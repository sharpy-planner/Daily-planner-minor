import type { StoredState, Task } from '../types'
import { isISODate } from './date'
import { normalizePriorities } from './priority'

/** Ключ хранения из PRD, раздел 6. */
export const STORAGE_KEY = 'daily-planner:tasks:v1'
export const STORAGE_VERSION = 1

/**
 * Разбирает запись задачи. Старые записи без `priority` не отбрасываются:
 * поле получает 0, а `normalizePriorities` расставит номера по createdAt.
 */
function parseTask(value: unknown): Task | null {
  if (typeof value !== 'object' || value === null) return null
  const task = value as Record<string, unknown>

  if (
    typeof task.id !== 'string' ||
    typeof task.text !== 'string' ||
    typeof task.done !== 'boolean' ||
    typeof task.createdAt !== 'number' ||
    typeof task.date !== 'string' ||
    !isISODate(task.date) ||
    typeof task.originDate !== 'string' ||
    !isISODate(task.originDate)
  ) {
    return null
  }

  const priority =
    typeof task.priority === 'number' &&
    Number.isInteger(task.priority) &&
    task.priority > 0
      ? task.priority
      : 0

  return {
    id: task.id,
    text: task.text.trim(),
    date: task.date,
    done: task.done,
    createdAt: task.createdAt,
    originDate: task.originDate,
    priority,
  }
}

/** Читает задачи из localStorage. Битые записи и чужая версия схемы отбрасываются. */
export function loadTasks(): Task[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed = JSON.parse(raw) as Partial<StoredState>
    if (parsed.version !== STORAGE_VERSION || !Array.isArray(parsed.tasks)) return []

    const tasks = parsed.tasks
      .map(parseTask)
      .filter((task): task is Task => task !== null)

    return normalizePriorities(tasks)
  } catch {
    return []
  }
}

/** Полностью перезаписывает состояние в localStorage. */
export function saveTasks(tasks: Task[]): void {
  try {
    const state: StoredState = { version: STORAGE_VERSION, tasks }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Приватный режим или переполнение — приложение продолжает работать в памяти.
  }
}
