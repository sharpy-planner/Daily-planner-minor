interface DateNavProps {
  isToday: boolean
  onPrev: () => void
  onNext: () => void
  onToday: () => void
}

export function DateNav({ isToday, onPrev, onNext, onToday }: DateNavProps) {
  return (
    <div className="nav">
      <button className="btn-icon" type="button" onClick={onPrev} aria-label="Предыдущий день">
        ‹
      </button>
      <button
        className="btn-today"
        type="button"
        onClick={onToday}
        disabled={isToday}
        aria-label="Перейти к сегодня"
      >
        Сегодня
      </button>
      <button className="btn-icon" type="button" onClick={onNext} aria-label="Следующий день">
        ›
      </button>
    </div>
  )
}
