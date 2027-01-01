import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { ensureDatabaseInitialized } from '@/db/init';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ abbr: string }> }
) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured. Set DATABASE_URL to enable the Neon API.', code: 'DB_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  const { abbr: rawAbbr } = await context.params;
  const abbr = rawAbbr.trim().toUpperCase();
  if (!abbr || abbr.length > 4 || !/^[A-Z]+$/.test(abbr)) {
    return NextResponse.json({ error: 'Invalid team abbreviation.' }, { status: 400 });
  }

  try {
    await ensureDatabaseInitialized();
    const sql = getDb();
    const rows = await sql`
      SELECT
        t.abbr,
        t.city,
        t.nickname,
        t.conference,
        t.division,
        t.color,
        t.slug,
        COUNT(f.visitor_id)::int AS "favoriteCount"
      FROM teams t
      LEFT JOIN user_favorites f ON f.team_abbr = t.abbr
      WHERE t.abbr = ${abbr}
      GROUP BY t.abbr, t.city, t.nickname, t.conference, t.division, t.color, t.slug
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: 'Team not found.' }, { status: 404 });
    }

    return NextResponse.json({ team: rows[0], source: 'neon' });
  } catch (error) {
    console.error('GET /api/teams/[abbr] failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to load team from database.' }, { status: 500 });
  }
}
