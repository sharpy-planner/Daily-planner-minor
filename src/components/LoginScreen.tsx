import { useState } from 'react';
import { useAuth } from '../lib/useAuth';

export function LoginScreen() {
  const { signIn, signUp, loading, error } = useAuth();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitting(true);

    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUp(email, password);
        setSubmitError('Регистрация успешна! Теперь войдите с этими данными.');
        setMode('signin');
      }
    } catch (err: any) {
      setSubmitError(err.message || 'Произошла ошибка');
    } finally {
      setSubmitting(false);
    }
  };

  const isFormValid = email.trim().length > 0 && password.length >= 6;

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f5f0fa 0%, #ede4f5 100%)',
      padding: '20px',
    }}>
      <div style={{
        background: 'white',
        borderRadius: '20px',
        padding: '40px',
        maxWidth: '400px',
        width: '100%',
        boxShadow: '0 4px 20px rgba(133, 105, 159, 0.1)',
      }}>
        <h1 style={{
          fontSize: '28px',
          fontWeight: '600',
          color: '#4a3d5c',
          marginBottom: '8px',
          textAlign: 'center',
        }}>
          Daily Plan
        </h1>
        <p style={{
          fontSize: '14px',
          color: '#85699f',
          textAlign: 'center',
          marginBottom: '32px',
        }}>
          {mode === 'signin' ? 'Войдите в свой аккаунт' : 'Создайте новый аккаунт'}
        </p>

        {/* Переключатель режимов */}
        <div style={{
          display: 'flex',
          gap: '8px',
          marginBottom: '24px',
          background: '#f5f0fa',
          borderRadius: '12px',
          padding: '4px',
        }}>
          <button
            type="button"
            onClick={() => { setMode('signin'); setSubmitError(null); }}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '10px',
              background: mode === 'signin' ? 'white' : 'transparent',
              color: mode === 'signin' ? '#4a3d5c' : '#85699f',
              fontWeight: mode === 'signin' ? '600' : '400',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            Вход
          </button>
          <button
            type="button"
            onClick={() => { setMode('signup'); setSubmitError(null); }}
            style={{
              flex: 1,
              padding: '10px',
              border: 'none',
              borderRadius: '10px',
              background: mode === 'signup' ? 'white' : 'transparent',
              color: mode === 'signup' ? '#4a3d5c' : '#85699f',
              fontWeight: mode === 'signup' ? '600' : '400',
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
          >
            Регистрация
          </button>
        </div>

        {/* Форма */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: '500',
              color: '#4a3d5c',
              marginBottom: '6px',
            }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              style={{
                width: '100%',
                padding: '12px',
                border: '1.5px solid #e8dfef',
                borderRadius: '10px',
                fontSize: '14px',
                color: '#4a3d5c',
                outline: 'none',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => e.target.style.borderColor = '#85699f'}
              onBlur={(e) => e.target.style.borderColor = '#e8dfef'}
            />
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{
              display: 'block',
              fontSize: '13px',
              fontWeight: '500',
              color: '#4a3d5c',
              marginBottom: '6px',
            }}>
              Пароль
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Минимум 6 символов"
              required
              minLength={6}
              style={{
                width: '100%',
                padding: '12px',
                border: '1.5px solid #e8dfef',
                borderRadius: '10px',
                fontSize: '14px',
                color: '#4a3d5c',
                outline: 'none',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box',
              }}
              onFocus={(e) => e.target.style.borderColor = '#85699f'}
              onBlur={(e) => e.target.style.borderColor = '#e8dfef'}
            />
          </div>

          {/* Ошибки */}
          {(error || submitError) && (
            <div style={{
              padding: '12px',
              background: '#fde8e8',
              border: '1px solid #fca5a5',
              borderRadius: '10px',
              fontSize: '13px',
              color: '#991b1b',
              marginBottom: '16px',
            }}>
              {submitError || error}
            </div>
          )}

          {/* Кнопка отправки */}
          <button
            type="submit"
            disabled={!isFormValid || submitting || loading}
            style={{
              width: '100%',
              padding: '14px',
              background: (!isFormValid || submitting || loading) ? '#c8b8dc' : '#85699f',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '15px',
              fontWeight: '600',
              cursor: (!isFormValid || submitting || loading) ? 'not-allowed' : 'pointer',
              transition: 'background 0.2s',
            }}
          >
            {submitting ? 'Загрузка...' : (mode === 'signin' ? 'Войти' : 'Зарегистрироваться')}
          </button>
        </form>
      </div>
    </div>
  );
}