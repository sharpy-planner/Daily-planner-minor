export interface Task {
  id: string
  text: string
  /** День, на который задача запланирована сейчас («YYYY-MM-DD»). */
  date: string
  done: boolean
  createdAt: number
  /** День, на который задача была создана изначально. */
  originDate: string
  /** Место в активной очереди дня: 1 — самое важное; у выполненных 0. */
  priority: number
}

export interface StoredState {
  version: number
  tasks: Task[]
}
