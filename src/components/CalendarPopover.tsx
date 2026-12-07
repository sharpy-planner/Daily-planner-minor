import { useEffect, useRef, useState } from 'react'
import {
  WEEKDAYS_SHORT,
  buildMonthGrid,
  formatMonthTitle,
  fromISO,
  todayISO,
} from '../lib/date'

interface CalendarPopoverProps {
  selectedDate: string
  onSelect: (iso: string) => void
  onClose: () => void
}

export function CalendarPopover({ selectedDate, onSelect, onClose }: CalendarPopoverProps) {
  const initial = fromISO(selectedDate)
  const [view, setView] = useState({ year: initial.getFullYear(), month: initial.getMonth() })
  const containerRef = useRef<HTMLDivElement>(null)
  const today = todayISO()

  useEffect(() => {
    function handleMouseDown(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [onClose])

  function shiftMonth(delta: number) {
    setView((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1)
      return { year: next.getFullYear(), month: next.getMonth() }
    })
  }

  const cells = buildMonthGrid(view.year, view.month)

  return (
    <div className="popover" ref={containerRef} role="dialog" aria-label="Календарь">
      <div className="calendar__head">
        <button
          className="btn-icon btn-icon--small"
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label="Предыдущий месяц"
        >
          ‹
        </button>
        <span className="calendar__title">{formatMonthTitle(view.year, view.month)}</span>
        <button
          className="btn-icon btn-icon--small"
          type="button"
          onClick={() => shiftMonth(1)}
          aria-label="Следующий месяц"
        >
          ›
        </button>
      </div>

      <div className="calendar__grid">
        {WEEKDAYS_SHORT.map((weekday) => (
          <span className="calendar__weekday" key={weekday}>
            {weekday}
          </span>
        ))}

        {cells.map((iso, index) => {
          if (!iso) {
            return <span className="calendar__blank" key={`blank-${index}`} />
          }

          const day = fromISO(iso).getDate()
          const className = [
            'calendar__day',
            iso === selectedDate ? 'calendar__day--selected' : '',
            iso === today ? 'calendar__day--today' : '',
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <button
              className={className}
              type="button"
              key={iso}
              onClick={() => onSelect(iso)}
              aria-label={`Выбрать ${iso}`}
              aria-current={iso === today ? 'date' : undefined}
            >
              {day}
            </button>
          )
        })}
      </div>
    </div>
  )
}
