import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users, userProgress, problems } from '@/lib/db/schema';
import { eq, count, desc } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const allUsers = await db.select({
      id: users.id,
      username: users.username,
      createdAt: users.createdAt,
      lastActive: users.lastActive,
    }).from(users).orderBy(desc(users.lastActive)).limit(50);

    const progressCounts = await db.select({
      userId: userProgress.userId,
      total: count(),
    }).from(userProgress)
      .where(eq(userProgress.status, 'solved'))
      .groupBy(userProgress.userId);

    const countMap: Record<string, number> = {};
    for (const row of progressCounts) {
      countMap[row.userId] = row.total;
    }

    const leaderboard = allUsers.map(u => ({
      ...u,
      solved: countMap[u.id] || 0,
    })).sort((a, b) => b.solved - a.solved);

    const totalProblems = await db.select({ total: count() }).from(problems);

    return NextResponse.json({
      leaderboard,
      totalProblems: totalProblems[0]?.total || 314,
    });
  } catch {
    return NextResponse.json({ leaderboard: [], totalProblems: 314 });
  }
}
