import { useCallback, useState } from 'react'
import { Calendar } from 'lucide-react'
import { CalendarPopover } from './components/CalendarPopover'
import { DateNav } from './components/DateNav'
import { LoginScreen } from './components/LoginScreen'
import { ProfileMenu } from './components/ProfileMenu'
import { StatsCard } from './components/StatsCard'
import { TaskInput } from './components/TaskInput'
import { TaskList } from './components/TaskList'
import { addDays, formatDateTitle, pluralTasks, todayISO } from './lib/date'
import { sortTasks } from './lib/priority'
import { useAuth } from './lib/useAuth'
import { useTasks } from './lib/useTasks'

export default function App() {
  const { isAuthenticated, username, login, logout } = useAuth()
  const { tasks, movedCount, addTask, toggleTask, deleteTask, setPriority } = useTasks()
  const [selectedDate, setSelectedDate] = useState(todayISO)
  const [calendarOpen, setCalendarOpen] = useState(false)
  const [bannerDismissed, setBannerDismissed] = useState(false)

  const closeCalendar = useCallback(() => setCalendarOpen(false), [])
  const today = todayISO()
  const dayTasks = sortTasks(tasks.filter((task) => task.date === selectedDate))
  const doneCount = dayTasks.filter((task) => task.done).length
  const activeCount = dayTasks.length - doneCount

  function handleSelectDate(iso: string) {
    setSelectedDate(iso)
    setCalendarOpen(false)
  }

  function handleLogout() {
    setCalendarOpen(false)
    setBannerDismissed(false)
    logout()
  }

  if (!isAuthenticated) {
    return <LoginScreen onLogin={login} />
  }

  return (
    <div className="app">
      <header className="header">
        <div className="header__row">
          <h1 className="date-title">{formatDateTitle(selectedDate)}</h1>

          <div className="header__nav">
            <DateNav
              isToday={selectedDate === today}
              onPrev={() => setSelectedDate(addDays(selectedDate, -1))}
              onNext={() => setSelectedDate(addDays(selectedDate, 1))}
              onToday={() => setSelectedDate(today)}
            />

            <div className="calendar-anchor">
              <button
                className="btn-icon"
                type="button"
                onClick={() => setCalendarOpen((open) => !open)}
                onMouseDown={(event) => event.stopPropagation()}
                aria-label="Открыть календарь"
                aria-haspopup="dialog"
                aria-expanded={calendarOpen}
              >
                <Calendar size={20} strokeWidth={1.75} aria-hidden="true" />
              </button>

              {calendarOpen && (
                <CalendarPopover
                  selectedDate={selectedDate}
                  onSelect={handleSelectDate}
                  onClose={closeCalendar}
                />
              )}
            </div>
          </div>

          <ProfileMenu username={username} onLogout={handleLogout} />
        </div>

        {movedCount > 0 && !bannerDismissed && (
          <p className="banner">
            <span className="banner__text">
              Перенесено на сегодня: {movedCount} {pluralTasks(movedCount)}
            </span>
            <button
              className="banner__close"
              type="button"
              onClick={() => setBannerDismissed(true)}
              aria-label="Скрыть уведомление о перенесённых задачах"
              title="Скрыть"
            >
              ✕
            </button>
          </p>
        )}
      </header>

      <main className="card">
        {dayTasks.length > 0 && <StatsCard done={doneCount} total={dayTasks.length} />}
        <TaskInput onSubmit={(text) => addTask(text, selectedDate)} />
        <TaskList
          tasks={dayTasks}
          priorityCount={activeCount}
          onToggle={toggleTask}
          onDelete={deleteTask}
          onPriorityChange={setPriority}
        />
      </main>
    </div>
  )
}
