import { NextResponse } from 'next/server';
import { neon } from '@neondatabase/serverless';

export async function POST(req: Request) {
  try {
    const { email, username, code } = await req.json();
    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code are required' }, { status: 400 });
    }

    const emailLower = email.toLowerCase().trim();
    const sql = neon(process.env.DATABASE_URL!);

    // Find valid, unused code
    const rows = await sql`
      SELECT * FROM verification_codes
      WHERE email = ${emailLower}
        AND code = ${code.trim()}
        AND used = FALSE
        AND expires_at > NOW()
      ORDER BY created_at DESC
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Invalid or expired code. Please try again.' }, { status: 400 });
    }

    // Mark code as used
    await sql`UPDATE verification_codes SET used = TRUE WHERE id = ${rows[0].id}`;

    // Get or create user
    const existing = await sql`SELECT * FROM users WHERE email = ${emailLower} LIMIT 1`;

    let user;
    if (existing.length > 0) {
      await sql`UPDATE users SET last_active = NOW() WHERE id = ${existing[0].id}`;
      user = existing[0];
    } else {
      // Check username uniqueness
      const taken = await sql`SELECT id FROM users WHERE username = ${username} LIMIT 1`;
      const finalUsername = taken.length > 0 ? `${username}_${Date.now().toString().slice(-4)}` : username;

      const created = await sql`
        INSERT INTO users (username, email)
        VALUES (${finalUsername}, ${emailLower})
        RETURNING *
      `;
      user = created[0];
    }

    return NextResponse.json({ user });
  } catch (error) {
    console.error('verify-otp error:', error);
    return NextResponse.json({ error: 'Verification failed' }, { status: 500 });
  }
}
