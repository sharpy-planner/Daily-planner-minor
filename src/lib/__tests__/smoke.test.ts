import { describe, it, expect } from 'vitest'
import { supabase } from '../supabaseClient'
import * as date from '../date'
import * as priority from '../priority'
import * as storage from '../storage'

describe('Smoke tests', () => {
  it('supabaseClient импортируется и клиент создан', () => {
    expect(supabase).toBeDefined()
    expect(supabase.auth).toBeDefined()
    expect(supabase.from).toBeDefined()
  })

  it('date.ts экспортирует основные функции', () => {
    expect(date.toISO).toBeDefined()
    expect(date.fromISO).toBeDefined()
    expect(date.todayISO).toBeDefined()
    expect(date.addDays).toBeDefined()
    expect(date.formatDateTitle).toBeDefined()
    expect(date.pluralTasks).toBeDefined()
    expect(date.buildMonthGrid).toBeDefined()
  })

  it('priority.ts экспортирует основные функции', () => {
    expect(priority.sortTasks).toBeDefined()
    expect(priority.renumberDay).toBeDefined()
    expect(priority.nextPriority).toBeDefined()
    expect(priority.completeTask).toBeDefined()
    expect(priority.reactivateTask).toBeDefined()
    expect(priority.moveTaskToPosition).toBeDefined()
    expect(priority.mergeCarried).toBeDefined()
    expect(priority.normalizePriorities).toBeDefined()
    expect(priority.priorityTone).toBeDefined()
  })

  it('storage.ts импортируется без ошибок', () => {
    expect(storage).toBeDefined()
  })
})