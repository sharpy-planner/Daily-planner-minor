import { useEffect, useRef, useState } from 'react'
import { priorityTone } from '../lib/priority'

interface PriorityPickerProps {
  value: number
  count: number
  onChange: (position: number) => void
}

/**
 * Квадратный индикатор приоритета и сетка 1…N.
 * Поповер закрывается по клику вне, Escape и после выбора.
 */
export function PriorityPicker({ value, count, onChange }: PriorityPickerProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return

    function handleMouseDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  const options = Array.from({ length: count }, (_, index) => index + 1)

  return (
    <div className="priority" ref={rootRef}>
      <button
        className={`priority__badge priority__badge--${priorityTone(value)}`}
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-label={`Приоритет ${value} из ${count}. Изменить приоритет`}
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Изменить приоритет"
      >
        {value}
      </button>

      {open && (
        <div className="priority__popover" role="dialog" aria-label="Выбор приоритета">
          <div className="priority__grid">
            {options.map((position) => {
              const className = [
                'priority__option',
                `priority__option--${priorityTone(position)}`,
                position === value ? 'is-current' : '',
              ]
                .filter(Boolean)
                .join(' ')

              return (
                <button
                  className={className}
                  type="button"
                  key={position}
                  onClick={() => {
                    onChange(position)
                    setOpen(false)
                  }}
                  aria-label={`Приоритет ${position}`}
                  aria-pressed={position === value}
                >
                  {position}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
