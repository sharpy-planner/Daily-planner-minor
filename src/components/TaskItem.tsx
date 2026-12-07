import * as Checkbox from '@radix-ui/react-checkbox'
import type { Task } from '../types'
import { PriorityPicker } from './PriorityPicker'

interface TaskItemProps {
  task: Task
  isCarried: boolean
  priorityCount: number
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onPriorityChange: (id: string, position: number) => void
}

export function TaskItem({
  task,
  isCarried,
  priorityCount,
  onToggle,
  onDelete,
  onPriorityChange,
}: TaskItemProps) {
  const className = [
    'task',
    task.done ? 'task--done' : '',
    isCarried && !task.done ? 'task--carried' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <li className={className} aria-label={isCarried ? 'перенесённая задача' : undefined}>
      <Checkbox.Root
        className="task__checkbox"
        checked={task.done}
        onCheckedChange={() => onToggle(task.id)}
        aria-label={`Выполнено: ${task.text}`}
      >
        <Checkbox.Indicator className="task__checkbox-indicator">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path
              d="M3 7.2 5.9 10 11 4.4"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </Checkbox.Indicator>
      </Checkbox.Root>
      <span className="task__text">{task.text}</span>
      {!task.done && (
        <PriorityPicker
          value={task.priority}
          count={priorityCount}
          onChange={(position) => onPriorityChange(task.id, position)}
        />
      )}
      <button
        className="task__delete"
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label={`Удалить: ${task.text}`}
        title="Удалить"
      >
        ✕
      </button>
    </li>
  )
}
