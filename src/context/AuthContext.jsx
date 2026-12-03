import { createContext, useContext, useMemo, useState, useCallback } from 'react';
import { MOCK_USERS } from '../data/mockData';

const AuthContext = createContext(null);

const STORAGE_KEY = 'display_materials_session_v1';

const stripSecret = (account) => ({
  id: account.id,
  name: account.name,
  email: account.email,
  role: account.role,
  roleLabel: account.roleLabel,
  department: account.department,
  faculty: account.faculty,
  teacherId: account.teacherId,
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const loginWithCredentials = useCallback((email, password) => {
    const found = MOCK_USERS.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      return { ok: false, message: 'Credenciales inválidas. Verifica el correo o usa un acceso rápido.' };
    }
    const safeUser = stripSecret(found);
    setUser(safeUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser));
    return { ok: true };
  }, []);

  const quickLogin = useCallback((userId) => {
    const found = MOCK_USERS.find((u) => u.id === userId);
    if (!found) return;
    const safeUser = stripSecret(found);
    setUser(safeUser);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safeUser));
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const value = useMemo(
    () => ({ user, loginWithCredentials, quickLogin, logout }),
    [user, loginWithCredentials, quickLogin, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe utilizarse dentro de un AuthProvider');
  }
  return context;
}