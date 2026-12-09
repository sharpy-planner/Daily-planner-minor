import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../lib/useAuth';

export function ProfileMenu() {
  const { user, signOut, loading } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Закрываем меню при клике вне его
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      setIsOpen(false);
    } catch (err) {
      console.error('Ошибка при выходе:', err);
    }
  };

  // Показываем email пользователя (или его часть)
  const displayEmail = user?.email ?? 'Гость';
  const shortEmail = displayEmail.length > 20 
    ? displayEmail.substring(0, 20) + '...' 
    : displayEmail;

  if (loading) {
    return (
      <div style={{
        padding: '8px 12px',
        background: '#f5f0fa',
        borderRadius: '12px',
        fontSize: '13px',
        color: '#85699f',
      }}>
        Загрузка...
      </div>
    );
  }

  if (!user) {
    return null; // Если не авторизован — не показываем меню
  }

  return (
  <div ref={menuRef} style={{ position: 'relative', marginLeft: 'auto' }}>
      {/* Кнопка с аватаркой/именем */}
     <button
  onClick={() => setIsOpen(!isOpen)}
  title={displayEmail}
  style={{
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4px',
    background: '#f5f0fa',
    border: 'none',
    borderRadius: '50%',
    cursor: 'pointer',
    transition: 'background 0.2s',
  }}
  onMouseEnter={(e) => e.currentTarget.style.background = '#ede4f5'}
  onMouseLeave={(e) => e.currentTarget.style.background = '#f5f0fa'}
>
  {/* Аватарка — первая буква email */}
  <div style={{
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    background: '#85699f',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: '600',
  }}>
    {displayEmail.charAt(0).toUpperCase()}
  </div>
</button>

      {/* Выпадающее меню */}
      {isOpen && (
        <div style={{
          position: 'absolute',
          top: '100%',
          right: 0,
          marginTop: '8px',
          background: 'white',
          borderRadius: '12px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
          padding: '8px',
          minWidth: '200px',
          zIndex: 1000,
        }}>
          <div style={{
            padding: '8px 12px',
            fontSize: '12px',
            color: '#85699f',
            borderBottom: '1px solid #f5f0fa',
            marginBottom: '8px',
            wordBreak: 'break-all',
          }}>
            {displayEmail}
          </div>
          <button
            onClick={handleSignOut}
            style={{
              width: '100%',
              padding: '10px 12px',
              background: 'transparent',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '13px',
              color: '#991b1b',
              textAlign: 'left',
              transition: 'background 0.2s',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#fde8e8'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            Выйти
          </button>
        </div>
      )}
    </div>
  );
}