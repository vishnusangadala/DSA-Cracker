'use client';
import { createContext, useContext, useEffect, useState } from 'react';

interface UserCtx {
  userId: string | null;
  username: string | null;
  login: (username: string, email: string) => Promise<void>;
  logout: () => void;
}

const UserContext = createContext<UserCtx>({ userId: null, username: null, login: async () => {}, logout: () => {} });
export const useUser = () => useContext(UserContext);

export default function UserProvider({ children }: { children: React.ReactNode }) {
  const [userId, setUserId] = useState<string | null>(null);
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('dsa_user');
    if (stored) {
      const { id, name } = JSON.parse(stored);
      setUserId(id);
      setUsername(name);
      // Update last_active
      fetch('/api/users/ping', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: id }) }).catch(() => {});
    }
  }, []);

  const login = async (username: string, email: string) => {
    const res = await fetch('/api/users/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email }),
    });
    const data = await res.json();
    if (data.user) {
      localStorage.setItem('dsa_user', JSON.stringify({ id: data.user.id, name: data.user.username }));
      setUserId(data.user.id);
      setUsername(data.user.username);
    }
  };

  const logout = () => {
    localStorage.removeItem('dsa_user');
    setUserId(null);
    setUsername(null);
  };

  return <UserContext.Provider value={{ userId, username, login, logout }}>{children}</UserContext.Provider>;
}
