import { randomUUID } from 'node:crypto';
import type { NextRequest, NextResponse } from 'next/server';

export const VISITOR_COOKIE_NAME = 'nfl_visitor_id';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function getVisitorId(request: NextRequest): string | null {
  const value = request.cookies.get(VISITOR_COOKIE_NAME)?.value;
  if (!value || !UUID_PATTERN.test(value)) return null;
  return value;
}

export function getOrCreateVisitorId(request: NextRequest): {
  visitorId: string;
  isNew: boolean;
} {
  const existing = getVisitorId(request);
  if (existing) {
    return { visitorId: existing, isNew: false };
  }
  return { visitorId: randomUUID(), isNew: true };
}

export function attachVisitorCookie(response: NextResponse, visitorId: string): void {
  response.cookies.set(VISITOR_COOKIE_NAME, visitorId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: ONE_YEAR_SECONDS,
  });
}
