'use client';
import { useState } from 'react';
import { ExternalLink, CheckCircle2, Circle, Clock } from 'lucide-react';
import { useUser } from './UserProvider';

interface Problem {
  id: number;
  lcNumber: number;
  name: string;
  difficulty: string;
  acceptanceRate: string | null;
  keyInsight: string | null;
  priority: string | null;
}

interface Props {
  problem: Problem;
  index: number;
  userStatus?: string;
  onStatusChange?: (problemId: number, status: string) => void;
}

const difficultyColor = {
  Easy: 'text-green-400',
  Medium: 'text-yellow-400',
  Hard: 'text-red-400',
};

const priorityBadge = {
  'Must know': 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  High: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
  Medium: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
  Hard: 'bg-red-500/15 text-red-400 border-red-500/30',
};

const statusCycle = ['todo', 'attempted', 'solved'];

export default function ProblemRow({ problem, index, userStatus = 'todo', onStatusChange }: Props) {
  const { userId } = useUser();
  const [status, setStatus] = useState(userStatus);
  const [updating, setUpdating] = useState(false);

  const cycleStatus = async () => {
    if (!userId) return;
    const next = statusCycle[(statusCycle.indexOf(status) + 1) % statusCycle.length];
    setStatus(next);
    setUpdating(true);
    try {
      await fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, problemId: problem.id, status: next }),
      });
      onStatusChange?.(problem.id, next);
    } finally {
      setUpdating(false);
    }
  };

  const lcUrl = `https://leetcode.com/problems/${problem.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}/`;

  return (
    <div className={`group flex items-center gap-3 px-4 py-3 hover:bg-[#1e1e1e] transition-colors border-b border-[#1e1e1e] last:border-0 ${status === 'solved' ? 'opacity-70' : ''}`}>
      {/* Status toggle */}
      <button
        onClick={cycleStatus}
        disabled={!userId || updating}
        title={userId ? `Mark as ${statusCycle[(statusCycle.indexOf(status) + 1) % statusCycle.length]}` : 'Sign in to track progress'}
        className="flex-shrink-0 transition-transform hover:scale-110 disabled:cursor-not-allowed"
      >
        {status === 'solved' ? (
          <CheckCircle2 className="h-5 w-5 text-green-400" />
        ) : status === 'attempted' ? (
          <Clock className="h-5 w-5 text-yellow-400" />
        ) : (
          <Circle className="h-5 w-5 text-gray-600 group-hover:text-gray-400" />
        )}
      </button>

      {/* Index */}
      <span className="w-8 flex-shrink-0 text-sm text-gray-600 text-right">{index}.</span>

      {/* LC Number */}
      <span className="w-12 flex-shrink-0 text-sm text-gray-500 font-mono">{problem.lcNumber}</span>

      {/* Problem name */}
      <a
        href={lcUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-1 min-w-0 flex items-center gap-1.5 text-sm font-medium text-gray-200 hover:text-green-400 transition-colors group/link"
      >
        <span className="truncate">{problem.name}</span>
        <ExternalLink className="h-3 w-3 flex-shrink-0 opacity-0 group-hover/link:opacity-100 transition-opacity" />
      </a>

      {/* Key Insight - hidden on small screens */}
      <span className="hidden lg:block w-52 flex-shrink-0 text-xs text-gray-500 truncate" title={problem.keyInsight || ''}>
        {problem.keyInsight}
      </span>

      {/* Acceptance */}
      <span className="hidden sm:block w-16 flex-shrink-0 text-sm text-gray-500 text-right">
        {problem.acceptanceRate ? `${parseFloat(problem.acceptanceRate).toFixed(1)}%` : '—'}
      </span>

      {/* Priority */}
      <span className={`hidden md:block w-24 flex-shrink-0 text-center text-xs border rounded-full px-2 py-0.5 ${priorityBadge[problem.priority as keyof typeof priorityBadge] || 'bg-gray-500/15 text-gray-400 border-gray-500/30'}`}>
        {problem.priority || '—'}
      </span>

      {/* Difficulty */}
      <span className={`w-16 flex-shrink-0 text-sm font-medium text-right ${difficultyColor[problem.difficulty as keyof typeof difficultyColor] || 'text-gray-400'}`}>
        {problem.difficulty}
      </span>
    </div>
  );
}
