import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { neon } from '@neondatabase/serverless';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { email, username } = await req.json();
    if (!email || !username) {
      return NextResponse.json({ error: 'Email and username are required' }, { status: 400 });
    }

    const emailLower = email.toLowerCase().trim();
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    const sql = neon(process.env.DATABASE_URL!);

    // Invalidate old unused codes for this email
    await sql`UPDATE verification_codes SET used = TRUE WHERE email = ${emailLower} AND used = FALSE`;

    // Store new code
    await sql`
      INSERT INTO verification_codes (email, code, expires_at)
      VALUES (${emailLower}, ${code}, ${expiresAt.toISOString()})
    `;

    // Send email via Resend
    await resend.emails.send({
      from: process.env.RESEND_FROM || 'onboarding@resend.dev',
      to: emailLower,
      subject: 'Your DSA Cracker verification code',
      html: `
        <div style="font-family: -apple-system, sans-serif; max-width: 480px; margin: 0 auto; background: #0f0f0f; color: #e5e7eb; padding: 40px; border-radius: 16px;">
          <div style="text-align: center; margin-bottom: 32px;">
            <div style="display: inline-flex; align-items: center; gap: 8px; background: #22c55e; color: black; padding: 8px 16px; border-radius: 8px; font-weight: bold; font-size: 18px;">
              DSA Cracker
            </div>
          </div>
          <h2 style="color: white; margin: 0 0 8px;">Hey ${username} 👋</h2>
          <p style="color: #9ca3af; margin: 0 0 32px;">Use the code below to verify your email. It expires in 10 minutes.</p>
          <div style="background: #1a1a1a; border: 1px solid #2a2a2a; border-radius: 12px; padding: 32px; text-align: center; margin-bottom: 32px;">
            <div style="font-size: 48px; font-weight: bold; letter-spacing: 12px; color: #22c55e; font-family: monospace;">${code}</div>
          </div>
          <p style="color: #6b7280; font-size: 13px; text-align: center;">If you didn't request this code, you can safely ignore this email.</p>
        </div>
      `,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('send-otp error:', error);
    return NextResponse.json({ error: 'Failed to send code' }, { status: 500 });
  }
}
