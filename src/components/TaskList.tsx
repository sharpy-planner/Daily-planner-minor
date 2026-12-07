import type { Task } from '../types'
import { TaskItem } from './TaskItem'

interface TaskListProps {
  tasks: Task[]
  priorityCount: number
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onPriorityChange: (id: string, position: number) => void
}

export function TaskList({
  tasks,
  priorityCount,
  onToggle,
  onDelete,
  onPriorityChange,
}: TaskListProps) {
  if (tasks.length === 0) {
    return <p className="empty">На этот день задач нет</p>
  }

  return (
    <ul className="tasks">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          isCarried={task.originDate < task.date}
          priorityCount={priorityCount}
          onToggle={onToggle}
          onDelete={onDelete}
          onPriorityChange={onPriorityChange}
        />
      ))}
    </ul>
  )
}
