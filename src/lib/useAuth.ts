import { useCallback, useState } from 'react'

export const AUTH_STORAGE_KEY = 'daily-planner:auth:v1'
export const AUTH_VERSION = 1
export const MAX_USERNAME_LENGTH = 30

export interface AuthState {
  isAuthenticated: boolean
  username: string
}

export interface AuthController extends AuthState {
  login: (username: string) => void
  logout: () => void
}

const GUEST: AuthState = { isAuthenticated: false, username: '' }

interface StoredAuth {
  version?: unknown
  isAuthenticated?: unknown
  username?: unknown
}

/** Читает mock-сессию. Битые данные и чужая версия считаются выходом. */
function readAuth(): AuthState {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY)
    if (!raw) return GUEST

    const parsed = JSON.parse(raw) as StoredAuth
    if (parsed.version !== AUTH_VERSION || parsed.isAuthenticated !== true) {
      return GUEST
    }
    if (typeof parsed.username !== 'string') return GUEST

    const username = parsed.username.trim().slice(0, MAX_USERNAME_LENGTH)
    if (!username) return GUEST

    return { isAuthenticated: true, username }
  } catch {
    return GUEST
  }
}

function saveAuth(username: string): void {
  try {
    window.localStorage.setItem(
      AUTH_STORAGE_KEY,
      JSON.stringify({
        version: AUTH_VERSION,
        isAuthenticated: true,
        username,
      }),
    )
  } catch {
    // Приватный режим или переполнение — сессия продолжает жить в памяти.
  }
}

function removeAuth(): void {
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY)
  } catch {
    // localStorage может быть недоступен — состояние всё равно сбрасываем.
  }
}

/** Mock-авторизация: имя в localStorage, без пароля, API и профилей. */
export function useAuth(): AuthController {
  const [state, setState] = useState<AuthState>(readAuth)

  const login = useCallback((username: string) => {
    const trimmed = username.trim().slice(0, MAX_USERNAME_LENGTH)
    if (!trimmed) return

    saveAuth(trimmed)
    setState({ isAuthenticated: true, username: trimmed })
  }, [])

  const logout = useCallback(() => {
    removeAuth()
    setState(GUEST)
  }, [])

  return { ...state, login, logout }
}
