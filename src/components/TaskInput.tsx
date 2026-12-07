import { useState } from 'react'
import type { FormEvent } from 'react'

interface TaskInputProps {
  onSubmit: (text: string) => void
}

export function TaskInput({ onSubmit }: TaskInputProps) {
  const [value, setValue] = useState('')
  const trimmed = value.trim()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!trimmed) return
    onSubmit(trimmed)
    setValue('')
  }

  return (
    <form className="task-input" onSubmit={handleSubmit}>
      <input
        className="input"
        type="text"
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Что нужно сделать?"
        aria-label="Новая задача"
        maxLength={200}
        autoComplete="off"
      />
      <button className="btn-primary" type="submit" disabled={!trimmed}>
        Добавить
      </button>
    </form>
  )
}
