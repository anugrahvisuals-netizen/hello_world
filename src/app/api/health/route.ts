import { NextResponse } from 'next/server';
import { getDb, isDatabaseConfigured } from '@/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { status: 'degraded', database: 'unconfigured' },
      { status: 503 }
    );
  }

  try {
    const sql = getDb();
    await sql`SELECT 1`;
    return NextResponse.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('Health check failed:', error instanceof Error ? error.message : error);
    return NextResponse.json(
      { status: 'error', database: 'unreachable' },
      { status: 500 }
    );
  }
}
