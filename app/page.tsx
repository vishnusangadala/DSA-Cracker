'use client';
import { useEffect, useState, useMemo } from 'react';
import GroupAccordion from '@/components/GroupAccordion';
import { useUser } from '@/components/UserProvider';
import { Search, SlidersHorizontal, CheckCircle2, Clock, Circle, Loader2 } from 'lucide-react';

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

export default function Home() {
  const { userId } = useUser();
  const [groups, setGroups] = useState<Group[]>([]);
  const [progressMap, setProgressMap] = useState<Record<number, string>>({});
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterDifficulty, setFilterDifficulty] = useState('All');
  const [filterPriority, setFilterPriority] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    fetch('/api/problems')
      .then(r => r.json())
      .then(d => { setGroups(d.groups || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!userId) { setProgressMap({}); return; }
    fetch(`/api/progress?userId=${userId}`)
      .then(r => r.json())
      .then(d => {
        const map: Record<number, string> = {};
        for (const row of d.progress || []) map[row.problemId] = row.status;
        setProgressMap(map);
      });
  }, [userId]);

  const handleProgressUpdate = (problemId: number, status: string) => {
    setProgressMap(prev => ({ ...prev, [problemId]: status }));
  };

  const filteredGroups = useMemo(() => {
    return groups.map(g => ({
      ...g,
      problems: g.problems.filter(p => {
        if (search && !p.name.toLowerCase().includes(search.toLowerCase()) &&
            !String(p.lcNumber).includes(search)) return false;
        if (filterDifficulty !== 'All' && p.difficulty !== filterDifficulty) return false;
        if (filterPriority !== 'All' && p.priority !== filterPriority) return false;
        if (filterStatus !== 'All') {
          const st = progressMap[p.id] || 'todo';
          if (filterStatus === 'Solved' && st !== 'solved') return false;
          if (filterStatus === 'Attempted' && st !== 'attempted') return false;
          if (filterStatus === 'Todo' && st !== 'todo') return false;
        }
        return true;
      }),
    })).filter(g => g.problems.length > 0);
  }, [groups, search, filterDifficulty, filterPriority, filterStatus, progressMap]);

  const totalSolved = Object.values(progressMap).filter(s => s === 'solved').length;
  const totalAttempted = Object.values(progressMap).filter(s => s === 'attempted').length;
  const totalProblems = groups.reduce((s, g) => s + g.problems.length, 0);

  const isFiltering = search || filterDifficulty !== 'All' || filterPriority !== 'All' || filterStatus !== 'All';

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Hero */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Amazon DSA <span className="text-green-500">400</span>
        </h1>
        <p className="mt-1 text-gray-400 text-sm">
          Top 400 LeetCode problems asked at Amazon — organized by pattern.
        </p>

        {/* Stats bar */}
        {userId && (
          <div className="mt-4 flex flex-wrap gap-4">
            <div className="flex items-center gap-2 text-sm">
              <CheckCircle2 className="h-4 w-4 text-green-400" />
              <span className="text-gray-300"><span className="text-white font-semibold">{totalSolved}</span> Solved</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4 text-yellow-400" />
              <span className="text-gray-300"><span className="text-white font-semibold">{totalAttempted}</span> Attempted</span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Circle className="h-4 w-4 text-gray-500" />
              <span className="text-gray-300"><span className="text-white font-semibold">{totalProblems - totalSolved - totalAttempted}</span> Remaining</span>
            </div>
            {totalProblems > 0 && (
              <div className="flex items-center gap-2 text-sm text-gray-400">
                {Math.round((totalSolved / totalProblems) * 100)}% complete
              </div>
            )}
          </div>
        )}

        {/* Overall progress bar */}
        {userId && totalProblems > 0 && (
          <div className="mt-3 h-1.5 w-full max-w-md rounded-full bg-[#2a2a2a] overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-green-600 to-green-400 transition-all duration-700"
              style={{ width: `${(totalSolved / totalProblems) * 100}%` }}
            />
          </div>
        )}
      </div>

      {/* Search + Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search problems or LC number..."
            className="w-full rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] pl-9 pr-3 py-2 text-sm text-white placeholder-gray-600 outline-none focus:border-green-500 transition-colors"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <SlidersHorizontal className="h-4 w-4 text-gray-500" />
          <select
            value={filterDifficulty}
            onChange={e => setFilterDifficulty(e.target.value)}
            className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] px-3 py-2 text-sm text-gray-300 outline-none focus:border-green-500 cursor-pointer"
          >
            <option value="All">All Levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
          <select
            value={filterPriority}
            onChange={e => setFilterPriority(e.target.value)}
            className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] px-3 py-2 text-sm text-gray-300 outline-none focus:border-green-500 cursor-pointer"
          >
            <option value="All">All Priority</option>
            <option value="Must know">Must Know</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
          </select>
          {userId && (
            <select
              value={filterStatus}
              onChange={e => setFilterStatus(e.target.value)}
              className="rounded-lg border border-[#2a2a2a] bg-[#1a1a1a] px-3 py-2 text-sm text-gray-300 outline-none focus:border-green-500 cursor-pointer"
            >
              <option value="All">All Status</option>
              <option value="Todo">Todo</option>
              <option value="Attempted">Attempted</option>
              <option value="Solved">Solved</option>
            </select>
          )}
          {isFiltering && (
            <button
              onClick={() => { setSearch(''); setFilterDifficulty('All'); setFilterPriority('All'); setFilterStatus('All'); }}
              className="text-xs text-gray-400 hover:text-white underline"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Results count when filtering */}
      {isFiltering && !loading && (
        <p className="mb-3 text-sm text-gray-500">
          {filteredGroups.reduce((s, g) => s + g.problems.length, 0)} problems found
        </p>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-green-500" />
        </div>
      )}

      {/* Groups */}
      {!loading && filteredGroups.map((group, i) => (
        <GroupAccordion
          key={group.id}
          group={group}
          defaultOpen={i === 0 && !isFiltering}
          progressMap={progressMap}
          onProgressUpdate={handleProgressUpdate}
        />
      ))}

      {!loading && filteredGroups.length === 0 && (
        <div className="text-center py-16 text-gray-500">
          <p className="text-lg">No problems found</p>
          <p className="text-sm mt-1">Try adjusting your filters</p>
        </div>
      )}
    </div>
  );
}
