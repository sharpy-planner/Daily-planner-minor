const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
]

const MONTHS_NOMINATIVE = [
  'Январь',
  'Февраль',
  'Март',
  'Апрель',
  'Май',
  'Июнь',
  'Июль',
  'Август',
  'Сентябрь',
  'Октябрь',
  'Ноябрь',
  'Декабрь',
]

/** Заголовки дней недели, неделя начинается с понедельника. */
export const WEEKDAYS_SHORT = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/

export function isISODate(value: string): boolean {
  if (!ISO_RE.test(value)) return false
  const date = fromISO(value)
  return toISO(date) === value
}

export function toISO(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function fromISO(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function todayISO(): string {
  return toISO(new Date())
}

export function addDays(iso: string, days: number): string {
  const date = fromISO(iso)
  date.setDate(date.getDate() + days)
  return toISO(date)
}

/** «Сегодня, 9 ноября», «Завтра, 10 ноября», иначе «9 ноября» (с годом, если он не текущий). */
export function formatDateTitle(iso: string): string {
  const date = fromISO(iso)
  const today = todayISO()
  const label = `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]}`

  if (iso === today) return `Сегодня, ${label}`
  if (iso === addDays(today, 1)) return `Завтра, ${label}`
  if (iso === addDays(today, -1)) return `Вчера, ${label}`

  const sameYear = date.getFullYear() === fromISO(today).getFullYear()
  return sameYear ? label : `${label} ${date.getFullYear()}`
}

export function formatMonthTitle(year: number, month: number): string {
  return `${MONTHS_NOMINATIVE[month]} ${year}`
}

/**
 * Сетка месяца: 7 колонок, неделя с понедельника.
 * Пустые ячейки в начале и конце — `null`.
 */
export function buildMonthGrid(year: number, month: number): (string | null)[] {
  const firstDay = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const mondayOffset = (firstDay.getDay() + 6) % 7

  const cells: (string | null)[] = []
  for (let i = 0; i < mondayOffset; i += 1) cells.push(null)

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toISO(new Date(year, month, day)))
  }

  while (cells.length % 7 !== 0) cells.push(null)
  return cells
}

export function pluralTasks(count: number): string {
  const mod10 = count % 10
  const mod100 = count % 100
  if (mod10 === 1 && mod100 !== 11) return 'задача'
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'задачи'
  return 'задач'
}
