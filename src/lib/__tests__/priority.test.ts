import { describe, it, expect } from 'vitest'
import type { Task } from '../../types'
import {
  priorityTone,
  nextPriority,
  completeTask,
  reactivateTask,
  sortTasks,
  renumberDay,
  moveTaskToPosition,
  NO_PRIORITY,
} from '../priority'

// Хелпер: создаём тестовую задачу
function makeTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    id: overrides.id,
    text: overrides.text ?? 'Тест',
    date: overrides.date ?? '2026-12-12',
    done: overrides.done ?? false,
    createdAt: overrides.createdAt ?? Date.now(),
    originDate: overrides.originDate ?? '2026-12-12',
    priority: overrides.priority ?? 1,
  }
}

describe('priority.ts', () => {
  describe('priorityTone', () => {
    it('1-3 → top', () => {
      expect(priorityTone(1)).toBe('top')
      expect(priorityTone(3)).toBe('top')
    })
    it('4-6 → mid', () => {
      expect(priorityTone(4)).toBe('mid')
      expect(priorityTone(6)).toBe('mid')
    })
    it('7+ → low', () => {
      expect(priorityTone(7)).toBe('low')
      expect(priorityTone(100)).toBe('low')
    })
  })

  describe('nextPriority', () => {
    it('пустой список → 1', () => {
      expect(nextPriority([], '2026-12-12')).toBe(1)
    })
    it('с задачами → max + 1', () => {
      const tasks = [
        makeTask({ id: '1', priority: 1 }),
        makeTask({ id: '2', priority: 3 }),
      ]
      expect(nextPriority(tasks, '2026-12-12')).toBe(4)
    })
    it('игнорирует выполненные', () => {
      const tasks = [
        makeTask({ id: '1', priority: 5, done: true }),
        makeTask({ id: '2', priority: 2, done: false }),
      ]
      expect(nextPriority(tasks, '2026-12-12')).toBe(3)
    })
    it('игнорирует задачи другого дня', () => {
      const tasks = [makeTask({ id: '1', priority: 10, date: '2026-12-11' })]
      expect(nextPriority(tasks, '2026-12-12')).toBe(1)
    })
  })

  describe('completeTask', () => {
    it('отмечает выполненной и ставит priority=0', () => {
      const tasks = [
        makeTask({ id: '1', priority: 1 }),
        makeTask({ id: '2', priority: 2 }),
      ]
      const result = completeTask(tasks, '1')
      const completed = result.find((t) => t.id === '1')
      expect(completed?.done).toBe(true)
      expect(completed?.priority).toBe(NO_PRIORITY)
    })
    it('перенумеровывает оставшиеся', () => {
      const tasks = [
        makeTask({ id: '1', priority: 1 }),
        makeTask({ id: '2', priority: 2 }),
        makeTask({ id: '3', priority: 3 }),
      ]
      const result = completeTask(tasks, '2')
      const active = result.filter((t) => !t.done)
      expect(active[0].priority).toBe(1)
      expect(active[1].priority).toBe(2)
    })
  })

  describe('reactivateTask', () => {
    it('снимает отметку и возвращает в конец очереди', () => {
      const tasks = [
        makeTask({ id: '1', priority: 1, done: false }),
        makeTask({ id: '2', priority: NO_PRIORITY, done: true }),
      ]
      const result = reactivateTask(tasks, '2')
      const reactivated = result.find((t) => t.id === '2')
      expect(reactivated?.done).toBe(false)
      expect(reactivated?.priority).toBe(2) // max(1) + 1
    })
  })

  describe('sortTasks', () => {
    it('выполненные в конце', () => {
      const tasks = [
        makeTask({ id: '1', done: true, createdAt: 100 }),
        makeTask({ id: '2', done: false, priority: 1 }),
      ]
      const sorted = sortTasks(tasks)
      expect(sorted[0].id).toBe('2')
      expect(sorted[1].id).toBe('1')
    })
    it('активные сортируются по приоритету', () => {
      const tasks = [
        makeTask({ id: '1', priority: 3 }),
        makeTask({ id: '2', priority: 1 }),
      ]
      const sorted = sortTasks(tasks)
      expect(sorted[0].id).toBe('2')
      expect(sorted[1].id).toBe('1')
    })
  })

  describe('moveTaskToPosition', () => {
    it('перемещает задачу на новую позицию', () => {
      const tasks = [
        makeTask({ id: '1', priority: 1 }),
        makeTask({ id: '2', priority: 2 }),
        makeTask({ id: '3', priority: 3 }),
      ]
      const result = moveTaskToPosition(tasks, '3', 1)
      const moved = result.find((t) => t.id === '3')
      expect(moved?.priority).toBe(1)
    })
    it('игнорирует невалидные позиции', () => {
      const tasks = [makeTask({ id: '1', priority: 1 })]
      const result = moveTaskToPosition(tasks, '1', NaN)
      expect(result).toEqual(tasks)
    })
  })

    describe('renumberDay', () => {
    it('перенумеровывает только указанный день', () => {
      const tasks = [
        makeTask({ id: '1', date: '2026-12-12', priority: 5 }),
        makeTask({ id: '2', date: '2026-12-12', priority: 2 }),
        makeTask({ id: '3', date: '2026-12-13', priority: 1 }),
      ]
      const result = renumberDay(tasks, '2026-12-12')

      // renumberDay НЕ меняет порядок массива, только значения priority
      const task1 = result.find((t) => t.id === '1')
      const task2 = result.find((t) => t.id === '2')
      const task3 = result.find((t) => t.id === '3')

      expect(task1?.priority).toBe(2) // была 5 → стала 2-й
      expect(task2?.priority).toBe(1) // была 2 → стала 1-й
      // Другой день не тронут
      expect(task3?.priority).toBe(1)
    })

    it('выполненные получают priority=0', () => {
      const tasks = [
        makeTask({ id: '1', date: '2026-12-12', priority: 1, done: false }),
        makeTask({ id: '2', date: '2026-12-12', priority: 0, done: true }),
      ]
      const result = renumberDay(tasks, '2026-12-12')
      expect(result.find((t) => t.id === '2')?.priority).toBe(NO_PRIORITY)
    })
  })
})