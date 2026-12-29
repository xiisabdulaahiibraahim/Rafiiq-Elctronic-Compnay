import { createContext, useContext, useEffect, useState } from 'react';
import { api, setCsrfToken, setSessionEndHandler } from '../lib/api.js';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [notice, setNotice] = useState('');

  function applySession(session) {
    setCsrfToken(session?.csrfToken);
    setUser(session?.user ?? null);
  }

  useEffect(() => {
    setSessionEndHandler(() => {
      applySession(null);
      setNotice('Your session has ended. Please log in again.');
    });
    api('/api/auth/me')
      .then((session) => {
        applySession(session);
        setStatus('ready');
      })
      .catch(() => setStatus('error'));
    return () => setSessionEndHandler(() => {});
  }, []);

  async function login(username, password) {
    applySession(await api('/api/auth/login', { method: 'POST', body: { username, password } }));
    setNotice('');
  }

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' });
    applySession(null);
  }

  async function changePassword(currentPassword, newPassword) {
    applySession(
      await api('/api/auth/password', { method: 'POST', body: { currentPassword, newPassword } })
    );
  }

  return (
    <AuthContext.Provider value={{ user, status, notice, login, logout, changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}
