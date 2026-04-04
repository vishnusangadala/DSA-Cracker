'use client';
import { useEffect, useState } from 'react';
import { Trophy, Users, CheckCircle2, TrendingUp, Loader2 } from 'lucide-react';
import { useUser } from '@/components/UserProvider';

interface UserStat {
  id: string;
  username: string;
  solved: number;
  createdAt: string;
  lastActive: string;
}

export default function StatsPage() {
  const { userId } = useUser();
  const [data, setData] = useState<{ leaderboard: UserStat[]; totalProblems: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/stats')
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <BarChart3Icon />
          Leaderboard
        </h1>
        <p className="mt-1 text-gray-400 text-sm">See how everyone is progressing across all 400 problems.</p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-green-500" />
        </div>
      ) : !data || data.leaderboard.length === 0 ? (
        <div className="text-center py-16 text-gray-500">
          <Users className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>No users yet. Sign in to be the first!</p>
        </div>
      ) : (
        <>
          {/* Summary cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
            <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] p-4">
              <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                <Users className="h-4 w-4" /> Total Users
              </div>
              <p className="text-2xl font-bold text-white">{data.leaderboard.length}</p>
            </div>
            <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] p-4">
              <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                <CheckCircle2 className="h-4 w-4 text-green-400" /> Total Problems
              </div>
              <p className="text-2xl font-bold text-white">{data.totalProblems}</p>
            </div>
            <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] p-4 col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
                <TrendingUp className="h-4 w-4 text-blue-400" /> Avg Solved
              </div>
              <p className="text-2xl font-bold text-white">
                {Math.round(data.leaderboard.reduce((s, u) => s + u.solved, 0) / Math.max(data.leaderboard.length, 1))}
              </p>
            </div>
          </div>

          {/* Leaderboard table */}
          <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] overflow-hidden">
            <div className="flex items-center gap-4 px-5 py-3 border-b border-[#2a2a2a] text-xs text-gray-500 uppercase tracking-wide">
              <span className="w-8">#</span>
              <span className="flex-1">User</span>
              <span className="w-32 text-center">Progress</span>
              <span className="w-20 text-right">Solved</span>
              <span className="hidden sm:block w-28 text-right">Last Active</span>
            </div>

            {data.leaderboard.map((user, i) => {
              const pct = Math.round((user.solved / data.totalProblems) * 100);
              const isMe = user.id === userId;
              return (
                <div
                  key={user.id}
                  className={`flex items-center gap-4 px-5 py-3.5 border-b border-[#1e1e1e] last:border-0 transition-colors ${isMe ? 'bg-green-500/5 border-green-500/20' : 'hover:bg-[#1a1a1a]'}`}
                >
                  <span className="w-8 text-center text-lg">
                    {i < 3 ? medals[i] : <span className="text-sm text-gray-500">{i + 1}</span>}
                  </span>
                  <div className="flex-1 flex items-center gap-2">
                    <div className={`flex h-7 w-7 items-center justify-center rounded-full font-semibold text-xs ${isMe ? 'bg-green-500/20 text-green-400' : 'bg-[#2a2a2a] text-gray-400'}`}>
                      {user.username[0]?.toUpperCase()}
                    </div>
                    <span className={`text-sm font-medium ${isMe ? 'text-green-400' : 'text-white'}`}>
                      {user.username}
                      {isMe && <span className="ml-1.5 text-xs text-green-500/70">(you)</span>}
                    </span>
                  </div>
                  <div className="w-32 flex items-center gap-2">
                    <div className="flex-1 h-1.5 rounded-full bg-[#2a2a2a] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-green-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-xs text-gray-500 w-8 text-right">{pct}%</span>
                  </div>
                  <span className="w-20 text-right text-sm font-semibold text-white">{user.solved}</span>
                  <span className="hidden sm:block w-28 text-right text-xs text-gray-500">
                    {new Date(user.lastActive).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function BarChart3Icon() {
  return <Trophy className="h-6 w-6 text-yellow-400" />;
}
