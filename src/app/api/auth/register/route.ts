import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { ensureDatabaseInitialized } from '@/db/init';
import { attachSessionCookie, hashPassword } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured.', code: 'DB_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  let body: { name?: unknown; email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { name?: unknown; email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (name.length < 2 || name.length > 80) {
    return NextResponse.json(
      { error: 'Name must be between 2 and 80 characters.' },
      { status: 400 }
    );
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 160) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  if (password.length < 6 || password.length > 128) {
    return NextResponse.json(
      { error: 'Password must be between 6 and 128 characters.' },
      { status: 400 }
    );
  }

  try {
    await ensureDatabaseInitialized();
    const sql = getDb();

    const existing = await sql`SELECT id FROM users WHERE email = ${email}`;
    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const id = randomUUID();
    const passwordHash = hashPassword(password);

    await sql`
      INSERT INTO users (id, name, email, password_hash)
      VALUES (${id}, ${name}, ${email}, ${passwordHash})
    `;

    const user = { id, name, email };
    const response = NextResponse.json({ user }, { status: 201 });
    attachSessionCookie(response, user);
    return response;
  } catch (error) {
    console.error('POST /api/auth/register failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to create account.' }, { status: 500 });
  }
}
