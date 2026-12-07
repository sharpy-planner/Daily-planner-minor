import { useCallback, useEffect, useState } from 'react'
import type { Task } from '../types'
import { todayISO } from './date'
import {
  completeTask,
  mergeCarried,
  moveTaskToPosition,
  nextPriority,
  reactivateTask,
  renumberDay,
} from './priority'
import { loadTasks, saveTasks } from './storage'

export interface TasksController {
  tasks: Task[]
  /**
   * Сколько незавершённых задач числится перенесёнными на сегодня:
   * `originDate < сегодня` и `date === сегодня`. Считается при запуске.
   */
  movedCount: number
  addTask: (text: string, date: string) => void
  toggleTask: (id: string) => void
  deleteTask: (id: string) => void
  /** Перестановка задачи внутри её дня: position — 1…N. */
  setPriority: (id: string, position: number) => void
}

/**
 * Автоперенос незавершённых задач на сегодня (PRD, функция 5).
 * Выполняется один раз при запуске, не при переключении дат.
 *
 * Перенесённые задачи встают в начало очереди сегодняшнего дня,
 * сохраняя свой прежний порядок; затем день перенумеровывается 1..N.
 *
 * `movedCount` считает ВСЕ перенесённые задачи, а не только те, что переехали
 * в этом запуске: задачи, перенесённые в прошлых сессиях, уже имеют
 * `date = сегодня`, но остаются с `originDate < date` и всё ещё красные.
 */
function applyRollover(tasks: Task[]): { tasks: Task[]; movedCount: number } {
  const today = todayISO()
  const carriedIds = new Set(
    tasks.filter((task) => !task.done && task.date < today).map((task) => task.id),
  )

  const next = carriedIds.size > 0 ? mergeCarried(tasks, today, carriedIds) : tasks

  const movedCount = next.filter(
    (task) => !task.done && task.originDate < today && task.date === today,
  ).length

  return { tasks: next, movedCount }
}

export function useTasks(): TasksController {
  const [state, setState] = useState(() => {
    const rolled = applyRollover(loadTasks())
    return { tasks: rolled.tasks, movedCount: rolled.movedCount }
  })

  useEffect(() => {
    saveTasks(state.tasks)
  }, [state.tasks])

  const addTask = useCallback((text: string, date: string) => {
    const trimmed = text.trim()
    if (!trimmed) return

    setState((prev) => {
      const task: Task = {
        id: crypto.randomUUID(),
        text: trimmed,
        date,
        done: false,
        createdAt: Date.now(),
        originDate: date,
        priority: nextPriority(prev.tasks, date),
      }

      return { ...prev, tasks: [...prev.tasks, task] }
    })
  }, [])

  const toggleTask = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.tasks.find((task) => task.id === id)
      if (!target) return prev

      const nextTasks = target.done
        ? reactivateTask(prev.tasks, id)
        : completeTask(prev.tasks, id)

      if (nextTasks === prev.tasks) return prev
      return { ...prev, tasks: nextTasks }
    })
  }, [])

  const deleteTask = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.tasks.find((task) => task.id === id)
      if (!target) return prev

      const remaining = prev.tasks.filter((task) => task.id !== id)
      return { ...prev, tasks: renumberDay(remaining, target.date) }
    })
  }, [])

  const setPriority = useCallback((id: string, position: number) => {
    setState((prev) => {
      const nextTasks = moveTaskToPosition(prev.tasks, id, position)
      if (nextTasks === prev.tasks) return prev
      return { ...prev, tasks: nextTasks }
    })
  }, [])

  return {
    tasks: state.tasks,
    movedCount: state.movedCount,
    addTask,
    toggleTask,
    deleteTask,
    setPriority,
  }
}
