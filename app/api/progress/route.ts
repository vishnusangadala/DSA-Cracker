import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { userProgress } from '@/lib/db/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get('userId');
  if (!userId) return NextResponse.json({ progress: [] });

  try {
    const rows = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
    return NextResponse.json({ progress: rows });
  } catch {
    return NextResponse.json({ progress: [] });
  }
}

export async function POST(req: Request) {
  try {
    const { userId, problemId, status } = await req.json();
    if (!userId || !problemId || !status) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const existing = await db.select().from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.problemId, problemId)))
      .limit(1);

    if (existing.length > 0) {
      await db.update(userProgress)
        .set({ status, updatedAt: new Date() })
        .where(and(eq(userProgress.userId, userId), eq(userProgress.problemId, problemId)));
    } else {
      await db.insert(userProgress).values({ userId, problemId, status });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to update progress' }, { status: 500 });
  }
}
