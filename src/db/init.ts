import { getDb } from '@/db';
import teamsSeed from '@/db/teams-seed.json';

let initPromise: Promise<void> | null = null;

async function runSchemaAndSeed(): Promise<void> {
  const sql = getDb();

  await sql`
    CREATE TABLE IF NOT EXISTS teams (
      abbr TEXT PRIMARY KEY,
      city TEXT NOT NULL,
      nickname TEXT NOT NULL,
      conference TEXT NOT NULL CHECK (conference IN ('AFC', 'NFC')),
      division TEXT NOT NULL CHECK (division IN ('East', 'North', 'South', 'West')),
      color TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS user_favorites (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      team_abbr TEXT NOT NULL REFERENCES teams(abbr) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, team_abbr)
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_user_favorites_user_id ON user_favorites(user_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_user_favorites_team_abbr ON user_favorites(team_abbr)`;

  const [{ count }] = (await sql`SELECT COUNT(*)::int AS count FROM teams`) as Array<{
    count: number;
  }>;

  if (count < teamsSeed.length) {
    for (const team of teamsSeed) {
      await sql`
        INSERT INTO teams (abbr, city, nickname, conference, division, color, slug)
        VALUES (${team.abbr}, ${team.city}, ${team.nickname}, ${team.conference}, ${team.division}, ${team.color}, ${team.slug})
        ON CONFLICT (abbr) DO UPDATE SET
          city = EXCLUDED.city,
          nickname = EXCLUDED.nickname,
          conference = EXCLUDED.conference,
          division = EXCLUDED.division,
          color = EXCLUDED.color,
          slug = EXCLUDED.slug
      `;
    }
  }
}

/**
 * Ensures the Neon Postgres schema exists and the 32 NFL teams are seeded.
 * Memoized per warm server instance; resets on failure so subsequent requests can retry.
 */
export async function ensureDatabaseInitialized(): Promise<void> {
  if (!initPromise) {
    initPromise = runSchemaAndSeed().catch((error) => {
      initPromise = null;
      throw error;
    });
  }
  return initPromise;
}
