import { neon } from '@neondatabase/serverless';

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0);
}

export function getDb() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl || !databaseUrl.trim()) {
    throw new Error('DATABASE_URL environment variable is not set.');
  }
  return neon(databaseUrl);
}
