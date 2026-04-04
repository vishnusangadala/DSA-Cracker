import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { groups, problems } from '@/lib/db/schema';
import { asc } from 'drizzle-orm';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const allGroups = await db.select().from(groups).orderBy(asc(groups.displayOrder));
    const allProblems = await db.select().from(problems).orderBy(asc(problems.groupId), asc(problems.displayOrder));

    const grouped = allGroups.map(g => ({
      ...g,
      problems: allProblems.filter(p => p.groupId === g.id),
    }));

    return NextResponse.json({ groups: grouped });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to fetch problems' }, { status: 500 });
  }
}
