import Link from 'next/link';
import { NewsFeed } from '@/components/NewsFeed';
import { Reveal, RevealLink } from '@/components/Reveal';
import { FEATURED_TEAM_TILES, getTeamLogoUrl } from '@/data/teams';

export default function HomePage() {
  return (
    <main id="main">
      <section className="hero">
        <video
          className="hero-video"
          autoPlay
          muted
          loop
          playsInline
          poster="/images/hero.webp"
          preload="metadata"
          aria-hidden="true"
        >
          <source src="/videos/hero-intro.mp4" type="video/mp4" />
        </video>
        <div className="hero-background hero-video-overlay" />
        <div className="container hero-content">
          <div className="hero-copy">
            <p className="eyebrow hero-in">
              <span /> THE NATIONAL FOOTBALL LEAGUE
            </p>
            <h1 className="hero-in">
              More than
              <br />a <em>game.</em>
            </h1>
            <p className="hero-caption hero-in">
              Every yard. Every play. Every moment that brings us together.
            </p>
            <div className="hero-actions hero-in">
              <Link className="button button-primary" href="/teams">
                Find your team
              </Link>
              <Link className="button hero-secondary" href="/game-day">
                Explore Game Day
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Reveal as="div" className="container stats-strip glass">
        <div className="stat">
          <strong>32</strong>
          <span>Teams</span>
        </div>
        <div className="stat">
          <strong>2</strong>
          <span>Conferences</span>
        </div>
        <div className="stat">
          <strong>8</strong>
          <span>Divisions</span>
        </div>
        <Link href="/teams" className="stat-link">
          Explore the league
        </Link>
      </Reveal>

      <section className="container section" id="discover">
        <Reveal as="div" className="section-heading">
          <div>
            <p className="eyebrow">
              <span /> FIND YOUR FOOTBALL
            </p>
            <h2>Two ways into the game.</h2>
          </div>
          <p>Choose your colors, understand the plays, and make game day your own.</p>
        </Reveal>

        <div className="feature-grid">
          <RevealLink className="feature-card glass" href="/teams">
            <div className="feature-visual team-visual">
              {FEATURED_TEAM_TILES.map((tile) => (
                <span key={tile.abbr} className={`mini-team ${tile.className}`}>
                  <img
                    src={getTeamLogoUrl(tile.abbr)}
                    alt={`${tile.abbr} logo`}
                    width={54}
                    height={54}
                  />
                </span>
              ))}
            </div>
            <div className="feature-content">
              <p className="eyebrow">TEAMS</p>
              <h3>Find your colors.</h3>
              <p>Discover all 32 teams and save the ones you follow.</p>
              <span className="text-link">Explore teams</span>
            </div>
          </RevealLink>

          <RevealLink className="feature-card glass" href="/game-day">
            <div className="feature-visual stadium-visual">
              <img src="/images/game-day.webp" alt="American football stadium at night" />
            </div>
            <div className="feature-content">
              <p className="eyebrow">GAME DAY</p>
              <h3>Every play matters.</h3>
              <p>Learn the game and find official schedules, scores and highlights.</p>
              <span className="text-link">Experience Game Day</span>
            </div>
          </RevealLink>
        </div>
      </section>

      <section className="container section" id="news">
        <Reveal as="div" className="section-heading">
          <div>
            <p className="eyebrow">
              <span /> LIVE HEADLINES
            </p>
            <h2>Latest NFL news.</h2>
          </div>
          <Link href="/news" className="stat-link">
            View all news
          </Link>
        </Reveal>

        <NewsFeed limit={6} />
      </section>

      <Reveal as="section" className="container closing">
        <div className="glass callout">
          <div>
            <p className="eyebrow">
              <span /> YOUR ACCOUNT
            </p>
            <h2>It starts at kickoff.</h2>
            <p>Create an account to save your favorite teams and follow every play.</p>
          </div>
          <Link className="button button-primary" href="/login">
            Sign in or create account
          </Link>
        </div>
      </Reveal>
    </main>
  );
}
