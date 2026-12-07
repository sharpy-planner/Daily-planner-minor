import type { Task } from '../types'

export type PriorityTone = 'top' | 'mid' | 'low'

/** У выполненных задач приоритета нет. */
export const NO_PRIORITY = 0

/** Три оттенка лавандового: 1–3, 4–6, 7+. */
export function priorityTone(priority: number): PriorityTone {
  if (priority <= 3) return 'top'
  if (priority <= 6) return 'mid'
  return 'low'
}

function priorityValue(task: Task): number {
  if (task.done) return Number.POSITIVE_INFINITY
  return Number.isInteger(task.priority) && task.priority > 0
    ? task.priority
    : Number.POSITIVE_INFINITY
}

/** Порядок внутри активной очереди дня: priority, затем createdAt, затем id. */
function comparePriority(a: Task, b: Task): number {
  const aPriority = priorityValue(a)
  const bPriority = priorityValue(b)
  if (aPriority !== bPriority) return aPriority - bPriority
  if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt
  return a.id.localeCompare(b.id)
}

/**
 * Сортировка для отображения: сначала невыполненные по priority,
 * затем выполненные — в порядке создания (приоритет к ним не применяется).
 */
export function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1
    if (a.done) {
      if (a.createdAt !== b.createdAt) return a.createdAt - b.createdAt
      return a.id.localeCompare(b.id)
    }
    return comparePriority(a, b)
  })
}

/**
 * Приводит priority к уникальным 1..N в пределах каждого дня — только для
 * невыполненных задач. У выполненных priority = 0.
 * Старые записи без priority получают номера по createdAt — это миграция.
 */
export function normalizePriorities(tasks: Task[]): Task[] {
  const activeByDate = new Map<string, Task[]>()

  for (const task of tasks) {
    if (task.done) continue
    const group = activeByDate.get(task.date)
    if (group) group.push(task)
    else activeByDate.set(task.date, [task])
  }

  const priorityById = new Map<string, number>()

  for (const group of activeByDate.values()) {
    const ordered = [...group].sort(comparePriority)
    ordered.forEach((task, index) => {
      priorityById.set(task.id, index + 1)
    })
  }

  return tasks.map((task) => {
    if (task.done) {
      return task.priority === NO_PRIORITY
        ? task
        : { ...task, priority: NO_PRIORITY }
    }

    const priority = priorityById.get(task.id) ?? 1
    return task.priority === priority ? task : { ...task, priority }
  })
}

/** Новая задача встаёт в конец очереди невыполненных задач выбранного дня. */
export function nextPriority(tasks: Task[], date: string): number {
  let max = 0

  for (const task of tasks) {
    if (task.done || task.date !== date) continue
    const priority = priorityValue(task)
    if (priority !== Number.POSITIVE_INFINITY && priority > max) max = priority
  }

  return max + 1
}

/** Перенумерация активной очереди дня 1..N; у выполненных priority = 0. */
export function renumberDay(tasks: Task[], date: string): Task[] {
  const active = tasks.filter((task) => task.date === date && !task.done)
  const ordered = [...active].sort(comparePriority)
  const priorityById = new Map(ordered.map((task, index) => [task.id, index + 1]))

  return tasks.map((task) => {
    if (task.date !== date) return task

    if (task.done) {
      return task.priority === NO_PRIORITY
        ? task
        : { ...task, priority: NO_PRIORITY }
    }

    const priority = priorityById.get(task.id) ?? 1
    return task.priority === priority ? task : { ...task, priority }
  })
}

/**
 * Перестановка внутри активной очереди дня:
 * активные задачи сортируются по priority, текущая удаляется,
 * вставляется на позицию `position` (1…N), затем очередь нумеруется заново.
 */
export function moveTaskToPosition(tasks: Task[], id: string, position: number): Task[] {
  if (!Number.isFinite(position)) return tasks
  const target = tasks.find((task) => task.id === id)
  if (!target || target.done) return tasks

  const active = tasks.filter((task) => task.date === target.date && !task.done)
  const ordered = [...active].sort(comparePriority)
  const currentIndex = ordered.findIndex((task) => task.id === id)
  if (currentIndex === -1) return tasks

  const nextIndex = Math.min(
    Math.max(Math.trunc(position) - 1, 0),
    ordered.length - 1,
  )
  if (nextIndex === currentIndex) return tasks

  const [moved] = ordered.splice(currentIndex, 1)
  ordered.splice(nextIndex, 0, moved)

  const priorityById = new Map(ordered.map((task, index) => [task.id, index + 1]))

  return tasks.map((task) => {
    if (task.date !== target.date || task.done) return task
    const priority = priorityById.get(task.id)
    if (priority === undefined || task.priority === priority) return task
    return { ...task, priority }
  })
}

/**
 * Слияние очередей после автопереноса: перенесённые активные задачи встают
 * в начало сегодняшнего дня (в своём прежнем порядке), сегодняшние активные —
 * следом. Выполненные в очередь не входят; все активные нумеруются 1..N.
 */
export function mergeCarried(
  tasks: Task[],
  today: string,
  carriedIds: ReadonlySet<string>,
): Task[] {
  const carried = tasks
    .filter((task) => carriedIds.has(task.id) && !task.done)
    .sort(comparePriority)
  const current = tasks
    .filter(
      (task) => task.date === today && !carriedIds.has(task.id) && !task.done,
    )
    .sort(comparePriority)
  const others = tasks.filter(
    (task) => !carriedIds.has(task.id) && !(task.date === today && !task.done),
  )

  const merged = [...carried, ...current].map((task, index) => ({
    ...task,
    date: today,
    priority: index + 1,
  }))

  return normalizePriorities([...others, ...merged])
}

/**
 * Отметка «выполнено»: задача выходит из активной очереди, остальные
 * невыполненные задачи дня перенумеровываются 1..N.
 */
export function completeTask(tasks: Task[], id: string): Task[] {
  const target = tasks.find((task) => task.id === id)
  if (!target || target.done) return tasks

  const next = tasks.map((task) =>
    task.id === id ? { ...task, done: true, priority: NO_PRIORITY } : task,
  )
  return renumberDay(next, target.date)
}

/**
 * Снятие отметки: задача возвращается в конец активной очереди дня
 * с priority = max(active) + 1, затем очередь нормализуется.
 */
export function reactivateTask(tasks: Task[], id: string): Task[] {
  const target = tasks.find((task) => task.id === id)
  if (!target || !target.done) return tasks

  const priority = nextPriority(tasks, target.date)
  const next = tasks.map((task) =>
    task.id === id ? { ...task, done: false, priority } : task,
  )
  return renumberDay(next, target.date)
}
