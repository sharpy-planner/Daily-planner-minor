import { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabaseClient';
import { mergeCarried } from './priority';
import { todayISO } from './date';
import { useAuth } from './useAuth';
import type { Task } from '../types';

type TaskWithCarried = Task & { isCarried?: boolean };

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<TaskWithCarried[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Маппинг из snake_case (Supabase) в camelCase (приложение)
  const mapTask = (t: any): Task => ({
    id: t.id,
    text: t.text,
    date: t.date,
    done: t.done,
    createdAt: new Date(t.created_at).getTime(),
    originDate: t.origin_date,
    priority: t.priority,
  });

  // Загрузка задач при изменении пользователя
  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoading(false);
      return;
    }

    loadTasks();
  }, [user]);

  async function loadTasks() {
    if (!user) return;

    setLoading(true);
    setError(null);

    try {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      const loadedTasks = (data || []).map(mapTask);
      const today = todayISO();

      // Находим невыполненные задачи с прошлых дат (просроченные)
      const carriedIds = new Set(
        loadedTasks
          .filter((t) => !t.done && t.date < today)
          .map((t) => t.id)
      );

      // Если есть перенесённые задачи — применяем mergeCarried
      if (carriedIds.size > 0) {
        const merged = mergeCarried(loadedTasks, today, carriedIds);

        // Помечаем перенесённые задачи для визуального выделения
        const markedTasks = merged.map((t) => ({
          ...t,
          isCarried: carriedIds.has(t.id),
        }));

        // Фикс: записываем приоритеты ВСЕХ активных задач сегодняшнего дня
        // (раньше записывали только carried → у обычных оставались старые приоритеты → дубликаты)
        for (const task of markedTasks) {
          if (task.date === today && !task.done) {
            await supabase
              .from('tasks')
              .update({ date: today, priority: task.priority })
              .eq('id', task.id)
              .eq('user_id', user.id);
          }
        }

        setTasks(markedTasks);
      } else {
        setTasks(loadedTasks);
      }
    } catch (err: any) {
      setError(err.message || 'Ошибка загрузки задач');
      console.error('Ошибка загрузки задач:', err);
    } finally {
      setLoading(false);
    }
  }

  // Перенумерация приоритетов: невыполненные получают 1,2,3...
  // Выполненные получают приоритет 0 (и не участвуют в нумерации)
  const renumberPriorities = useCallback(async (date: string) => {
    if (!user) return;

    const { data: tasksOnDate, error } = await supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .eq('date', date)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Ошибка при ренумерации:', error);
      return;
    }

    let activeIndex = 1;

    for (const task of tasksOnDate) {
      const newPriority = task.done ? 0 : activeIndex;
      if (!task.done) activeIndex++;

      if (task.priority !== newPriority) {
        await supabase
          .from('tasks')
          .update({ priority: newPriority })
          .eq('id', task.id)
          .eq('user_id', user.id);
      }
    }

    await loadTasks();
  }, [user]);

  const addTask = useCallback(async (text: string, date: string) => {
    if (!user || !text.trim()) return;

    const newTask = {
      user_id: user.id,
      text: text.trim(),
      done: false,
      date: date,
      origin_date: date,
      priority: 0,
    };

    try {
      const { error } = await supabase
        .from('tasks')
        .insert([newTask])
        .select()
        .single();

      if (error) {
        throw error;
      }

      await renumberPriorities(date);
    } catch (err: any) {
      setError(err.message || 'Ошибка добавления задачи');
      console.error('Ошибка добавления задачи:', err);
    }
  }, [user, renumberPriorities]);

  const toggleTask = useCallback(async (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .update({ done: !task.done })
        .eq('id', taskId)
        .eq('user_id', user!.id);

      if (error) {
        throw error;
      }

      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t))
      );

      // Пересчитываем приоритеты после изменения статуса
      await renumberPriorities(task.date);
    } catch (err: any) {
      setError(err.message || 'Ошибка обновления задачи');
      console.error('Ошибка обновления задачи:', err);
    }
  }, [tasks, user, renumberPriorities]);

  const deleteTask = useCallback(async (taskId: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    try {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', taskId)
        .eq('user_id', user!.id);

      if (error) {
        throw error;
      }

      setTasks((prev) => prev.filter((t) => t.id !== taskId));

      await renumberPriorities(task.date);
    } catch (err: any) {
      setError(err.message || 'Ошибка удаления задачи');
      console.error('Ошибка удаления задачи:', err);
    }
  }, [tasks, user, renumberPriorities]);

  const setPriority = useCallback(async (taskId: string, priority: number) => {
    try {
      const { error } = await supabase
        .from('tasks')
        .update({ priority })
        .eq('id', taskId)
        .eq('user_id', user!.id);

      if (error) {
        throw error;
      }

      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, priority } : t))
      );
    } catch (err: any) {
      setError(err.message || 'Ошибка обновления приоритета');
      console.error('Ошибка обновления приоритета:', err);
    }
  }, [user]);

  // Подсчёт перенесённых задач
  const movedCount = tasks.filter(
    (task) => task.originDate !== task.date
  ).length;

  return {
    tasks,
    movedCount,
    loading,
    error,
    addTask,
    toggleTask,
    deleteTask,
    setPriority,
    refreshTasks: loadTasks,
  };
}