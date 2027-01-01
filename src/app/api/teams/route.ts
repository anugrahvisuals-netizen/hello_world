import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { ensureDatabaseInitialized } from '@/db/init';

export const dynamic = 'force-dynamic';

const VALID_CONFERENCES = new Set(['AFC', 'NFC']);
const VALID_DIVISIONS = new Set(['East', 'North', 'South', 'West']);

export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured. Set DATABASE_URL to enable the Neon API.', code: 'DB_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  const { searchParams } = request.nextUrl;
  const conferenceParam = searchParams.get('conference')?.trim().toUpperCase() || null;
  const divisionRaw = searchParams.get('division')?.trim() || null;
  const divisionParam = divisionRaw
    ? divisionRaw.charAt(0).toUpperCase() + divisionRaw.slice(1).toLowerCase()
    : null;
  const query = searchParams.get('q')?.trim().toLowerCase() || '';

  const conference =
    conferenceParam && conferenceParam !== 'ALL' && VALID_CONFERENCES.has(conferenceParam)
      ? conferenceParam
      : null;
  const division =
    divisionParam && VALID_DIVISIONS.has(divisionParam) ? divisionParam : null;
  const likePattern = query ? `%${query}%` : null;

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
      WHERE
        (${conference}::text IS NULL OR t.conference = ${conference})
        AND (${division}::text IS NULL OR t.division = ${division})
        AND (
          ${likePattern}::text IS NULL
          OR LOWER(t.abbr || ' ' || t.city || ' ' || t.nickname || ' ' || t.conference || ' ' || t.division) LIKE ${likePattern}
        )
      GROUP BY t.abbr, t.city, t.nickname, t.conference, t.division, t.color, t.slug
      ORDER BY t.conference ASC, t.division ASC, t.city ASC, t.nickname ASC
    `;

    return NextResponse.json({
      teams: rows,
      count: rows.length,
      source: 'neon',
    });
  } catch (error) {
    console.error('GET /api/teams failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to load teams from database.' }, { status: 500 });
  }
}
