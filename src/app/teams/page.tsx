import type { Metadata } from 'next';
import Link from 'next/link';
import { Reveal } from '@/components/Reveal';
import { TeamDirectory } from '@/components/teams/TeamDirectory';

export const metadata: Metadata = {
  title: 'Teams — NFL More Than a Game',
};

export default function TeamsPage() {
  return (
    <main id="main" className="container">
      <Reveal as="section" className="page-intro">
        <div>
          <p className="eyebrow">
            <span /> THE LEAGUE
          </p>
          <h1>
            One league.
            <br />
            <em>32 teams.</em>
          </h1>
          <p>Explore the clubs, their divisions and the communities behind every game.</p>
        </div>
        <div className="conference-stats glass">
          <div>
            <strong>AFC</strong>
            <span>16 teams</span>
          </div>
          <div>
            <strong>NFC</strong>
            <span>16 teams</span>
          </div>
        </div>
      </Reveal>

      <TeamDirectory />

      <section className="closing">
        <div className="glass callout">
          <div>
            <p className="eyebrow">
              <span /> NEXT UP
            </p>
            <h2>Make every play count.</h2>
            <p>Now that you have your team, get ready for game day.</p>
          </div>
          <Link className="button button-primary" href="/game-day">
            Explore Game Day
          </Link>
        </div>
      </section>
    </main>
  );
}
