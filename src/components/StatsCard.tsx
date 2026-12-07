import { useState } from 'react'
import catImage from '../assets/cat.png'

interface StatsCardProps {
  done: number
  total: number
}

const RING_SIZE = 64
const RING_RADIUS = 27
const RING_CENTER = RING_SIZE / 2
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS

/** Тёмный блок счётчика с круговым индикатором (DESIGN.md, раздел 6.7). */
export function StatsCard({ done, total }: StatsCardProps) {
  const [catFailed, setCatFailed] = useState(false)
  const percent = total > 0 ? Math.round((done / total) * 100) : 0
  const dashOffset = CIRCUMFERENCE * (1 - percent / 100)
  const isComplete = total > 0 && done === total

  return (
    <div className="stats">
      <div className="stats__summary">
        <div className="stats__text">
          <span className="stats__label">Выполнено</span>
          <span className="stats__value">
            {done} из {total}
          </span>
        </div>

        {isComplete &&
          (catFailed ? (
            <span
              className="stats__cat stats__cat--fallback"
              role="img"
              aria-label="Котик"
            >
              🐱
            </span>
          ) : (
            <img
              className="stats__cat"
              src={catImage}
              alt="Котик"
              onError={() => setCatFailed(true)}
            />
          ))}
      </div>

      <div className="stats__ring" aria-hidden="true">
        <svg viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} width={RING_SIZE} height={RING_SIZE}>
          <circle
            className="stats__track"
            cx={RING_CENTER}
            cy={RING_CENTER}
            r={RING_RADIUS}
          />
          <circle
            className="stats__progress"
            cx={RING_CENTER}
            cy={RING_CENTER}
            r={RING_RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
            transform={`rotate(-90 ${RING_CENTER} ${RING_CENTER})`}
          />
        </svg>
        <span className="stats__percent">{percent}%</span>
      </div>
    </div>
  )
}
