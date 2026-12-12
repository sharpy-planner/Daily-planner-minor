import { describe, it, expect } from 'vitest'
import {
  toISO,
  fromISO,
  isISODate,
  addDays,
  todayISO,
  pluralTasks,
  buildMonthGrid,
} from '../date'

describe('date.ts', () => {
  describe('toISO / fromISO', () => {
    it('roundtrip: Date → ISO → Date', () => {
      const date = new Date(2026, 11, 12) // 12 декабря 2026
      expect(toISO(fromISO(toISO(date)))).toBe('2026-12-12')
    })
  })

  describe('isISODate', () => {
    it('принимает валидный ISO', () => {
      expect(isISODate('2026-12-12')).toBe(true)
    })
    it('отклоняет невалидные строки', () => {
      expect(isISODate('12-12-2026')).toBe(false)
      expect(isISODate('')).toBe(false)
      expect(isISODate('not-a-date')).toBe(false)
    })
    it('отклоняет несуществующую дату', () => {
      expect(isISODate('2026-02-30')).toBe(false)
    })
  })

  describe('addDays', () => {
    it('прибавляет дни', () => {
      expect(addDays('2026-12-12', 1)).toBe('2026-12-13')
      expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    })
    it('вычитает дни', () => {
      expect(addDays('2026-12-12', -1)).toBe('2026-12-11')
    })
  })

  describe('todayISO', () => {
    it('возвращает строку в формате YYYY-MM-DD', () => {
      const today = todayISO()
      expect(isISODate(today)).toBe(true)
    })
  })

  describe('pluralTasks', () => {
    it('склонение: 1 задача', () => {
      expect(pluralTasks(1)).toBe('задача')
    })
    it('склонение: 2-4 задачи', () => {
      expect(pluralTasks(2)).toBe('задачи')
      expect(pluralTasks(4)).toBe('задачи')
    })
    it('склонение: 5-20 задач', () => {
      expect(pluralTasks(5)).toBe('задач')
      expect(pluralTasks(20)).toBe('задач')
    })
    it('пограничный случай: 21 задача', () => {
      expect(pluralTasks(21)).toBe('задача')
    })
  })

  describe('buildMonthGrid', () => {
    it('декабрь 2026: 31 день, начинается во вторник', () => {
      const grid = buildMonthGrid(2026, 11) // 11 = декабрь (0-indexed)
      // 1 декабря 2026 — вторник, значит 1 null в начале (понедельник)
      expect(grid[0]).toBeNull()
      expect(grid[1]).toBe('2026-12-01')
      expect(grid[31]).toBe('2026-12-31')
      // Сетка должна быть кратна 7
      expect(grid.length % 7).toBe(0)
    })
  })
})