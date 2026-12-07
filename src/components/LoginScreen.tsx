import { useState } from 'react'
import type { FormEvent } from 'react'
import { MAX_USERNAME_LENGTH } from '../lib/useAuth'

interface LoginScreenProps {
  onLogin: (username: string) => void
}

/** Mock-вход по имени: без пароля, API и регистрации. */
export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = name.trim()

    if (!trimmed) {
      setError('Введите имя, чтобы войти')
      return
    }

    setError('')
    onLogin(trimmed)
  }

  return (
    <div className="login">
      <div className="login__card">
        <h1 className="login__title">Daily Plan</h1>
        <p className="login__subtitle">
          Войдите, чтобы перейти к задачам на сегодня
        </p>

        <form className="login__form" onSubmit={handleSubmit} noValidate>
          <label className="login__label" htmlFor="login-name">
            Ваше имя
          </label>
          <input
            className="login__input"
            id="login-name"
            type="text"
            value={name}
            onChange={(event) => {
              setName(event.target.value)
              if (error) setError('')
            }}
            placeholder="Например, Аня"
            maxLength={MAX_USERNAME_LENGTH}
            autoComplete="name"
            autoFocus
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'login-error' : undefined}
          />

          {error && (
            <p className="login__error" id="login-error" role="alert">
              {error}
            </p>
          )}

          <button className="btn-primary login__submit" type="submit">
            Войти
          </button>
        </form>
      </div>
    </div>
  )
}
