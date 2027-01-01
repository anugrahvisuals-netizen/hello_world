import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { ensureDatabaseInitialized } from '@/db/init';
import { getSessionUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ abbr: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured.', code: 'DB_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  const user = getSessionUser(request);
  if (!user) {
    return NextResponse.json(
      { error: 'Please sign in to manage favorite teams.', code: 'AUTH_REQUIRED' },
      { status: 401 }
    );
  }

  const { abbr: rawAbbr } = await context.params;
  const abbr = rawAbbr.trim().toUpperCase();
  if (!/^[A-Z]{2,3}$/.test(abbr)) {
    return NextResponse.json({ error: 'Invalid team abbreviation.' }, { status: 400 });
  }

  try {
    await ensureDatabaseInitialized();
    const sql = getDb();
    await sql`
      DELETE FROM user_favorites
      WHERE user_id = ${user.id} AND team_abbr = ${abbr}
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
    console.error('DELETE /api/favorites/[abbr] failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to remove favorite team.' }, { status: 500 });
  }
}
