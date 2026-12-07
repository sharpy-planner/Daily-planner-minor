import { useEffect, useRef, useState } from 'react'
import { LogOut } from 'lucide-react'

interface ProfileMenuProps {
  username: string
  onLogout: () => void
}

/** Аватар с первой буквой имени и меню профиля. */
export function ProfileMenu({ username, onLogout }: ProfileMenuProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const initial = username.trim().charAt(0).toUpperCase() || '?'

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

  function handleLogout() {
    setOpen(false)
    onLogout()
  }

  return (
    <div className="profile" ref={rootRef}>
      <button
        className="profile__avatar"
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-label="Открыть меню профиля"
        aria-haspopup="menu"
        aria-expanded={open}
        title={username}
      >
        {initial}
      </button>

      {open && (
        <div className="profile__menu" role="menu" aria-label="Меню профиля">
          <p className="profile__name">{username}</p>
          <div className="profile__divider" role="separator" />
          <div className="profile__logout">
            <span className="profile__logout-label" id="profile-logout-label">
              Выйти
            </span>
            <button
              className="profile__logout-button"
              type="button"
              role="menuitem"
              aria-labelledby="profile-logout-label"
              onClick={handleLogout}
            >
              <LogOut size={16} strokeWidth={1.75} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
