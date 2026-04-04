'use client';
import { useState, useEffect } from 'react';
import { ChevronDown, CheckCircle2, Circle, Clock } from 'lucide-react';
import ProblemRow from './ProblemRow';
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

interface Group {
  id: number;
  name: string;
  slug: string;
  icon: string | null;
  problemCount: number | null;
  difficultyFocus: string | null;
  displayOrder: number;
  problems: Problem[];
}

interface Props {
  group: Group;
  defaultOpen?: boolean;
  progressMap?: Record<number, string>;
  onProgressUpdate?: (problemId: number, status: string) => void;
}

const difficultyColors = {
  'Easy-Medium': 'text-green-400',
  'Medium': 'text-yellow-400',
  'Medium-Hard': 'text-orange-400',
  'Easy-Medium-Hard': 'text-blue-400',
};

export default function GroupAccordion({ group, defaultOpen = false, progressMap = {}, onProgressUpdate }: Props) {
  const [open, setOpen] = useState(defaultOpen);
  const { userId } = useUser();

  const solved = group.problems.filter(p => progressMap[p.id] === 'solved').length;
  const attempted = group.problems.filter(p => progressMap[p.id] === 'attempted').length;
  const total = group.problems.length;
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;

  const easyCount = group.problems.filter(p => p.difficulty === 'Easy').length;
  const mediumCount = group.problems.filter(p => p.difficulty === 'Medium').length;
  const hardCount = group.problems.filter(p => p.difficulty === 'Hard').length;

  return (
    <div className="rounded-xl border border-[#2a2a2a] bg-[#141414] overflow-hidden mb-3">
      {/* Header */}
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 px-5 py-4 hover:bg-[#1a1a1a] transition-colors text-left"
      >
        {/* Icon */}
        <span className="text-2xl flex-shrink-0">{group.icon}</span>

        {/* Title + meta */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-white text-base">{group.name}</h3>
            {group.difficultyFocus && (
              <span className={`text-xs ${difficultyColors[group.difficultyFocus as keyof typeof difficultyColors] || 'text-gray-400'}`}>
                {group.difficultyFocus}
              </span>
            )}
          </div>
          {/* Difficulty breakdown */}
          <div className="flex items-center gap-3 mt-1">
            {easyCount > 0 && <span className="text-xs text-green-400">{easyCount} Easy</span>}
            {mediumCount > 0 && <span className="text-xs text-yellow-400">{mediumCount} Medium</span>}
            {hardCount > 0 && <span className="text-xs text-red-400">{hardCount} Hard</span>}
          </div>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-4 flex-shrink-0">
          {userId && (
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-24 h-1.5 rounded-full bg-[#2a2a2a] overflow-hidden">
                <div
                  className="h-full rounded-full bg-green-500 transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-xs text-gray-400 w-8 text-right">{pct}%</span>
            </div>
          )}

          <div className="flex items-center gap-1 text-sm">
            {userId ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-green-400" />
                <span className="text-gray-300">{solved}</span>
                {attempted > 0 && (
                  <>
                    <Clock className="h-4 w-4 text-yellow-400 ml-1" />
                    <span className="text-gray-300">{attempted}</span>
                  </>
                )}
                <span className="text-gray-500">/ {total}</span>
              </>
            ) : (
              <span className="text-gray-400 font-medium">{total} problems</span>
            )}
          </div>

          <ChevronDown
            className={`h-4 w-4 text-gray-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        </div>
      </button>

      {/* Problems list */}
      {open && (
        <div>
          {/* Column headers */}
          <div className="flex items-center gap-3 px-4 py-2 border-t border-[#2a2a2a] bg-[#0f0f0f] text-xs text-gray-600 uppercase tracking-wide">
            <span className="w-5 flex-shrink-0" />
            <span className="w-8 flex-shrink-0 text-right">#</span>
            <span className="w-12 flex-shrink-0">LC</span>
            <span className="flex-1">Problem</span>
            <span className="hidden lg:block w-52 flex-shrink-0">Key Insight</span>
            <span className="hidden sm:block w-16 flex-shrink-0 text-right">Accept%</span>
            <span className="hidden md:block w-24 flex-shrink-0 text-center">Priority</span>
            <span className="w-16 flex-shrink-0 text-right">Level</span>
          </div>

          {group.problems.map((problem, idx) => (
            <ProblemRow
              key={problem.id}
              problem={problem}
              index={idx + 1}
              userStatus={progressMap[problem.id] || 'todo'}
              onStatusChange={onProgressUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
}
