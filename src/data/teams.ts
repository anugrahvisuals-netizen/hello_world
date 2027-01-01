export type Conference = 'AFC' | 'NFC';
export type Division = 'East' | 'North' | 'South' | 'West';

export interface Team {
  conference: Conference;
  division: Division;
  abbr: string;
  city: string;
  nickname: string;
  color: string;
  slug: string;
}

type TeamTuple = readonly [
  abbr: string,
  city: string,
  nickname: string,
  color: string,
  slug: string,
];

export const CONFERENCES: readonly Conference[] = ['AFC', 'NFC'];
export const DIVISIONS: readonly Division[] = ['East', 'North', 'South', 'West'];

export const TEAMS_BY_CONFERENCE: Record<Conference, Record<Division, readonly TeamTuple[]>> = {
  AFC: {
    East: [
      ['BUF', 'Buffalo', 'Bills', '#00338D', 'buffalo-bills'],
      ['MIA', 'Miami', 'Dolphins', '#008E97', 'miami-dolphins'],
      ['NE', 'New England', 'Patriots', '#002244', 'new-england-patriots'],
      ['NYJ', 'New York', 'Jets', '#125740', 'new-york-jets'],
    ],
    North: [
      ['BAL', 'Baltimore', 'Ravens', '#241773', 'baltimore-ravens'],
      ['CIN', 'Cincinnati', 'Bengals', '#FB4F14', 'cincinnati-bengals'],
      ['CLE', 'Cleveland', 'Browns', '#78401c', 'cleveland-browns'],
      ['PIT', 'Pittsburgh', 'Steelers', '#463b1d', 'pittsburgh-steelers'],
    ],
    South: [
      ['HOU', 'Houston', 'Texans', '#03202F', 'houston-texans'],
      ['IND', 'Indianapolis', 'Colts', '#002C5F', 'indianapolis-colts'],
      ['JAX', 'Jacksonville', 'Jaguars', '#006778', 'jacksonville-jaguars'],
      ['TEN', 'Tennessee', 'Titans', '#4B92DB', 'tennessee-titans'],
    ],
    West: [
      ['DEN', 'Denver', 'Broncos', '#FB4F14', 'denver-broncos'],
      ['KC', 'Kansas City', 'Chiefs', '#E31837', 'kansas-city-chiefs'],
      ['LV', 'Las Vegas', 'Raiders', '#565b61', 'las-vegas-raiders'],
      ['LAC', 'Los Angeles', 'Chargers', '#0078a8', 'los-angeles-chargers'],
    ],
  },
  NFC: {
    East: [
      ['DAL', 'Dallas', 'Cowboys', '#183456', 'dallas-cowboys'],
      ['NYG', 'New York', 'Giants', '#0B2265', 'new-york-giants'],
      ['PHI', 'Philadelphia', 'Eagles', '#004C54', 'philadelphia-eagles'],
      ['WAS', 'Washington', 'Commanders', '#5A1414', 'washington-commanders'],
    ],
    North: [
      ['CHI', 'Chicago', 'Bears', '#0B162A', 'chicago-bears'],
      ['DET', 'Detroit', 'Lions', '#0076B6', 'detroit-lions'],
      ['GB', 'Green Bay', 'Packers', '#203731', 'green-bay-packers'],
      ['MIN', 'Minnesota', 'Vikings', '#4F2683', 'minnesota-vikings'],
    ],
    South: [
      ['ATL', 'Atlanta', 'Falcons', '#A71930', 'atlanta-falcons'],
      ['CAR', 'Carolina', 'Panthers', '#0085CA', 'carolina-panthers'],
      ['NO', 'New Orleans', 'Saints', '#817346', 'new-orleans-saints'],
      ['TB', 'Tampa Bay', 'Buccaneers', '#D50A0A', 'tampa-bay-buccaneers'],
    ],
    West: [
      ['ARI', 'Arizona', 'Cardinals', '#97233F', 'arizona-cardinals'],
      ['LAR', 'Los Angeles', 'Rams', '#003594', 'los-angeles-rams'],
      ['SF', 'San Francisco', '49ers', '#AA0000', 'san-francisco-49ers'],
      ['SEA', 'Seattle', 'Seahawks', '#002244', 'seattle-seahawks'],
    ],
  },
};

export const ALL_TEAMS: readonly Team[] = CONFERENCES.flatMap((conference) =>
  DIVISIONS.flatMap((division) =>
    TEAMS_BY_CONFERENCE[conference][division].map(([abbr, city, nickname, color, slug]) => ({
      conference,
      division,
      abbr,
      city,
      nickname,
      color,
      slug,
    }))
  )
);

export const FEATURED_TEAM_TILES = [
  { abbr: 'BUF', className: 'color-buf' },
  { abbr: 'KC', className: 'color-kc' },
  { abbr: 'SF', className: 'color-sf' },
  { abbr: 'PHI', className: 'color-phi' },
  { abbr: 'DET', className: 'color-det' },
  { abbr: 'BAL', className: 'color-bal' },
] as const;

export const NFL_LOGO_URL = `/api/image?url=${encodeURIComponent(
  'https://a.espncdn.com/i/teamlogos/leagues/500/nfl.png'
)}`;

const ESPN_ABBR_MAP: Record<string, string> = {
  WAS: 'wsh',
};

export function getTeamLogoUrl(abbr: string): string {
  const upper = abbr.trim().toUpperCase();
  const espnAbbr = ESPN_ABBR_MAP[upper] ?? upper.toLowerCase();
  const raw = `https://a.espncdn.com/i/teamlogos/nfl/500/${espnAbbr}.png`;
  return `/api/image?url=${encodeURIComponent(raw)}`;
}
