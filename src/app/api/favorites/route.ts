import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { ensureDatabaseInitialized } from '@/db/init';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

function normalizeAbbr(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim().toUpperCase();
  return /^[A-Z]{2,3}$/.test(cleaned) ? cleaned : null;
}

export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured.', code: 'DB_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  const user = getSessionUser(request);
  if (!user) {
    return NextResponse.json({ favorites: [], authenticated: false });
  }

  try {
    await ensureDatabaseInitialized();
    const sql = getDb();
    const rows = await sql`
      SELECT team_abbr
      FROM user_favorites
      WHERE user_id = ${user.id}
      ORDER BY created_at ASC
    `;
    return NextResponse.json({
      favorites: rows.map((row) => row.team_abbr as string),
      authenticated: true,
      source: 'neon',
    });
  } catch (error) {
    console.error('GET /api/favorites failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to load favorites.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured.', code: 'DB_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  const user = getSessionUser(request);
  if (!user) {
    return NextResponse.json(
      { error: 'Please sign in to save favorite teams.', code: 'AUTH_REQUIRED' },
      { status: 401 }
    );
  }

  let body: { abbr?: unknown };
  try {
    body = (await request.json()) as { abbr?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const abbr = normalizeAbbr(body.abbr);
  if (!abbr) {
    return NextResponse.json({ error: 'Provide a valid team abbreviation in "abbr".' }, { status: 400 });
  }

  try {
    await ensureDatabaseInitialized();
    const sql = getDb();
    const validTeam = await sql`SELECT abbr FROM teams WHERE abbr = ${abbr}`;
    if (validTeam.length === 0) {
      return NextResponse.json({ error: 'Team not found.' }, { status: 404 });
    }

    await sql`
      INSERT INTO user_favorites (user_id, team_abbr)
      VALUES (${user.id}, ${abbr})
      ON CONFLICT (user_id, team_abbr) DO NOTHING
    `;

    const updated = await sql`
      SELECT team_abbr
      FROM user_favorites
      WHERE user_id = ${user.id}
      ORDER BY created_at ASC
    `;

    return NextResponse.json({
      favorites: updated.map((row) => row.team_abbr as string),
      authenticated: true,
      source: 'neon',
    });
  } catch (error) {
    console.error('POST /api/favorites failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to save favorite team.' }, { status: 500 });
  }
}
