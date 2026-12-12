import { describe, it, expect } from 'vitest'
import * as date from '../date'
import * as priority from '../priority'

describe('Smoke tests', () => {
  it('модуль date.ts загружается и экспортирует API', () => {
    expect(date.toISO).toBeTypeOf('function')
    expect(date.fromISO).toBeTypeOf('function')
    expect(date.todayISO).toBeTypeOf('function')
    expect(date.addDays).toBeTypeOf('function')
    expect(date.formatDateTitle).toBeTypeOf('function')
    expect(date.pluralTasks).toBeTypeOf('function')
    expect(date.buildMonthGrid).toBeTypeOf('function')
  })

  it('модуль priority.ts загружается и экспортирует API', () => {
    expect(priority.sortTasks).toBeTypeOf('function')
    expect(priority.renumberDay).toBeTypeOf('function')
    expect(priority.nextPriority).toBeTypeOf('function')
    expect(priority.completeTask).toBeTypeOf('function')
    expect(priority.reactivateTask).toBeTypeOf('function')
    expect(priority.moveTaskToPosition).toBeTypeOf('function')
    expect(priority.mergeCarried).toBeTypeOf('function')
    expect(priority.normalizePriorities).toBeTypeOf('function')
    expect(priority.priorityTone).toBeTypeOf('function')
  })
})