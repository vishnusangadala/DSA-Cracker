import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { users } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const { username, email } = await req.json();
    if (!username || !email) {
      return NextResponse.json({ error: 'Username and email are required' }, { status: 400 });
    }

    // Check if user exists by email
    const existing = await db.select().from(users).where(eq(users.email, email.toLowerCase())).limit(1);

    if (existing.length > 0) {
      // Update last_active
      await db.update(users)
        .set({ lastActive: new Date() })
        .where(eq(users.id, existing[0].id));
      return NextResponse.json({ user: existing[0] });
    }

    // Create new user
    const newUser = await db.insert(users)
      .values({ username, email: email.toLowerCase() })
      .returning();

    return NextResponse.json({ user: newUser[0] }, { status: 201 });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    if (msg.includes('unique')) {
      return NextResponse.json({ error: 'Username already taken, try another.' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to login' }, { status: 500 });
  }
}
