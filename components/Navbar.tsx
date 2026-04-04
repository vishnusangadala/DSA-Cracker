'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useUser } from './UserProvider';
import LoginModal from './LoginModal';
import { Code2, BarChart3, User, LogOut } from 'lucide-react';

export default function Navbar() {
  const { userId, username, logout } = useUser();
  const [showLogin, setShowLogin] = useState(false);

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-[#2a2a2a] bg-[#0f0f0f]/95 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 font-bold text-lg">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500">
                <Code2 className="h-4 w-4 text-black" />
              </div>
              <span className="hidden sm:inline">DSA <span className="text-green-500">Cracker</span></span>
            </Link>

            {/* Nav links */}
            <div className="flex items-center gap-1 text-sm text-gray-400">
              <Link href="/" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 hover:bg-[#1e1e1e] hover:text-white transition-colors">
                <Code2 className="h-4 w-4" />
                <span className="hidden sm:inline">Problems</span>
              </Link>
              <Link href="/stats" className="flex items-center gap-1.5 rounded-md px-3 py-1.5 hover:bg-[#1e1e1e] hover:text-white transition-colors">
                <BarChart3 className="h-4 w-4" />
                <span className="hidden sm:inline">Stats</span>
              </Link>
            </div>

            {/* User section */}
            <div className="flex items-center gap-2">
              {userId ? (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-2 text-sm text-gray-300">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-green-500/20 text-green-400 font-semibold text-xs">
                      {username?.[0]?.toUpperCase()}
                    </div>
                    <span>{username}</span>
                  </div>
                  <button
                    onClick={logout}
                    className="flex items-center gap-1 rounded-md px-2 py-1.5 text-sm text-gray-400 hover:bg-[#1e1e1e] hover:text-white transition-colors"
                    title="Sign out"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowLogin(true)}
                  className="flex items-center gap-1.5 rounded-md bg-green-500 px-3 py-1.5 text-sm font-medium text-black hover:bg-green-400 transition-colors"
                >
                  <User className="h-3.5 w-3.5" />
                  Sign In
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </>
  );
}
