-- Neon Postgres schema for NFL: More Than a Game

CREATE TABLE IF NOT EXISTS teams (
  abbr TEXT PRIMARY KEY,
  city TEXT NOT NULL,
  nickname TEXT NOT NULL,
  conference TEXT NOT NULL CHECK (conference IN ('AFC', 'NFC')),
  division TEXT NOT NULL CHECK (division IN ('East', 'North', 'South', 'West')),
  color TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS favorites (
  visitor_id TEXT NOT NULL,
  team_abbr TEXT NOT NULL REFERENCES teams(abbr) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (visitor_id, team_abbr)
);

CREATE INDEX IF NOT EXISTS idx_favorites_visitor_id ON favorites(visitor_id);
CREATE INDEX IF NOT EXISTS idx_favorites_team_abbr ON favorites(team_abbr);
