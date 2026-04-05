'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const SESSION_KEY = 'dsa_user';
const SESSION_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days

interface StoredSession { id: string; name: string; expiresAt: number; }

interface UserCtx {
  userId: string | null;
  username: string | null;
  saveSession: (id: string, name: string) => void;
  logout: () => void;
}

const UserContext = createContext<UserCtx>({
  userId: null, username: null, saveSession: () => {}, logout: () => {},
});

export const useUser = () => useContext(UserContext);

export default function UserProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const session: StoredSession = JSON.parse(raw);
      if (Date.now() > session.expiresAt) { localStorage.removeItem(SESSION_KEY); return; }
      setUserId(session.id);
      setUsername(session.name);
      fetch('/api/users/ping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: session.id }) }).catch(() => {});
    } catch { localStorage.removeItem(SESSION_KEY); }
  }, []);

  const saveSession = (id: string, name: string) => {
    const session: StoredSession = { id, name, expiresAt: Date.now() + SESSION_TTL };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUserId(id);
    setUsername(name);
  };

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    setUserId(null);
    setUsername(null);
  };

  return (
    <UserContext.Provider value={{ userId, username, saveSession, logout }}>
      {children}
    </UserContext.Provider>
  );
}
