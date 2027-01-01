import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { ensureDatabaseInitialized } from '@/db/init';
import { attachVisitorCookie, getOrCreateVisitorId, getVisitorId } from '@/lib/visitor';

export const dynamic = 'force-dynamic';

function normalizeAbbr(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const cleaned = value.trim().toUpperCase();
  return /^[A-Z]{2,3}$/.test(cleaned) ? cleaned : null;
}

export async function GET(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: 'Database is not configured. Set DATABASE_URL to enable the Neon API.', code: 'DB_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  const visitorId = getVisitorId(request);
  if (!visitorId) {
    return NextResponse.json({ favorites: [], source: 'neon' });
  }

  try {
    await ensureDatabaseInitialized();
    const sql = getDb();
    const rows = await sql`
      SELECT team_abbr
      FROM favorites
      WHERE visitor_id = ${visitorId}
      ORDER BY created_at ASC
    `;
    return NextResponse.json({
      favorites: rows.map((row) => row.team_abbr as string),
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
      { error: 'Database is not configured. Set DATABASE_URL to enable the Neon API.', code: 'DB_NOT_CONFIGURED' },
      { status: 503 }
    );
  }

  let body: { abbr?: unknown; abbrs?: unknown };
  try {
    body = (await request.json()) as { abbr?: unknown; abbrs?: unknown };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const rawList: unknown[] = Array.isArray(body.abbrs)
    ? body.abbrs
    : body.abbr !== undefined
      ? [body.abbr]
      : [];

  const abbrs = [...new Set(rawList.map(normalizeAbbr).filter((v): v is string => v !== null))];
  if (abbrs.length === 0) {
    return NextResponse.json(
      { error: 'Provide a valid team abbreviation in "abbr" or "abbrs".' },
      { status: 400 }
    );
  }
  if (abbrs.length > 32) {
    return NextResponse.json({ error: 'Too many team abbreviations.' }, { status: 400 });
  }

  const { visitorId, isNew } = getOrCreateVisitorId(request);

  try {
    await ensureDatabaseInitialized();
    const sql = getDb();
    const validTeams = await sql`
      SELECT abbr FROM teams WHERE abbr = ANY(${abbrs}::text[])
    `;
    const validAbbrs = validTeams.map((row) => row.abbr as string);

    if (validAbbrs.length === 0) {
      return NextResponse.json({ error: 'No matching NFL teams found.' }, { status: 404 });
    }

    for (const abbr of validAbbrs) {
      await sql`
        INSERT INTO favorites (visitor_id, team_abbr)
        VALUES (${visitorId}, ${abbr})
        ON CONFLICT (visitor_id, team_abbr) DO NOTHING
      `;
    }

    const updated = await sql`
      SELECT team_abbr
      FROM favorites
      WHERE visitor_id = ${visitorId}
      ORDER BY created_at ASC
    `;

    const response = NextResponse.json({
      favorites: updated.map((row) => row.team_abbr as string),
      source: 'neon',
    });

    if (isNew) {
      attachVisitorCookie(response, visitorId);
    }

    return response;
  } catch (error) {
    console.error('POST /api/favorites failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to save favorite team.' }, { status: 500 });
  }
}
