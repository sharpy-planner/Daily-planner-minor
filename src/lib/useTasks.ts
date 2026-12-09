import { useState, useEffect, useCallback } from 'react';
import { supabase } from './supabaseClient';
import { useAuth } from './useAuth';

export interface Task {
  id: string;
  user_id: string;
  text: string;
  done: boolean;
  date: string;
  origin_date: string;
  priority: number;
  created_at: string;
}

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

      setTasks(data || []);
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
    (task) => task.origin_date !== task.date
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