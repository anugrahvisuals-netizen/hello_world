import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { neon } from '@neondatabase/serverless';

const __dirname = dirname(fileURLToPath(import.meta.url));
const rootDir = join(__dirname, '..');

function loadEnvFile(filePath) {
  if (!existsSync(filePath)) return;
  const content = readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    if (process.env[key]) continue;
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadEnvFile(join(rootDir, '.env.local'));
loadEnvFile(join(rootDir, '.env'));

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('Error: DATABASE_URL is not set. Add it to .env.local or your environment.');
  process.exit(1);
}

const sql = neon(databaseUrl);

async function main() {
  const teams = JSON.parse(readFileSync(join(rootDir, 'src', 'db', 'teams-seed.json'), 'utf8'));

  console.log('Creating Neon tables and indexes...');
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
    CREATE TABLE IF NOT EXISTS favorites (
      visitor_id TEXT NOT NULL,
      team_abbr TEXT NOT NULL REFERENCES teams(abbr) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (visitor_id, team_abbr)
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_favorites_visitor_id ON favorites(visitor_id)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_favorites_team_abbr ON favorites(team_abbr)`;

  console.log(`Seeding ${teams.length} NFL teams...`);
  for (const team of teams) {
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

  const [{ count }] = await sql`SELECT COUNT(*)::int AS count FROM teams`;
  console.log(`Done! ${count} teams are ready in Neon Postgres.`);
}

main().catch((error) => {
  console.error('Database initialization failed:', error instanceof Error ? error.message : error);
  process.exit(1);
});
