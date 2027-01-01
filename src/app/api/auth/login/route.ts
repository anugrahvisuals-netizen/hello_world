import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { ensureDatabaseInitialized } from '@/db/init';
import { attachSessionCookie, verifyPassword } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured.', code: 'DB_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = (await request.json()) as { email?: unknown; password?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email || !password) {
    return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  try {
    await ensureDatabaseInitialized();
    const sql = getDb();

    const rows = (await sql`
      SELECT id, name, email, password_hash
      FROM users
      WHERE email = ${email}
      LIMIT 1
    `) as Array<{ id: string; name: string; email: string; password_hash: string }>;

    if (rows.length === 0 || !verifyPassword(password, rows[0].password_hash)) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const user = { id: rows[0].id, name: rows[0].name, email: rows[0].email };
    const response = NextResponse.json({ user });
    attachSessionCookie(response, user);
    return response;
  } catch (error) {
    console.error('POST /api/auth/login failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to sign in.' }, { status: 500 });
  }
}
