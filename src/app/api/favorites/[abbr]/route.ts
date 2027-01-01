import { NextRequest, NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { ensureDatabaseInitialized } from '@/db/init';
import { getVisitorId } from '@/lib/visitor';

export const dynamic = 'force-dynamic';

export async function DELETE(
  request: NextRequest,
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
  if (!/^[A-Z]{2,3}$/.test(abbr)) {
    return NextResponse.json({ error: 'Invalid team abbreviation.' }, { status: 400 });
  }

  const visitorId = getVisitorId(request);
  if (!visitorId) {
    return NextResponse.json({ favorites: [], source: 'neon' });
  }

  try {
    await ensureDatabaseInitialized();
    const sql = getDb();
    await sql`
      DELETE FROM favorites
      WHERE visitor_id = ${visitorId} AND team_abbr = ${abbr}
    `;

    const updated = await sql`
      SELECT team_abbr
      FROM favorites
      WHERE visitor_id = ${visitorId}
      ORDER BY created_at ASC
    `;

    return NextResponse.json({
      favorites: updated.map((row) => row.team_abbr as string),
      source: 'neon',
    });
  } catch (error) {
    console.error('DELETE /api/favorites/[abbr] failed:', error instanceof Error ? error.message : error);
    return NextResponse.json({ error: 'Failed to remove favorite team.' }, { status: 500 });
  }
}
