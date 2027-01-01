import type { Metadata } from 'next';
import { NewsFeed } from '@/components/NewsFeed';
import { Reveal } from '@/components/Reveal';

export const metadata: Metadata = {
  title: 'Live NFL News — NFL More Than a Game',
  description: 'Live breaking news, headlines, and updates across all 32 NFL teams.',
};

export default function NewsPage() {
  return (
    <main id="main" className="container">
      <Reveal as="section" className="page-intro">
        <div>
          <p className="eyebrow">
            <span /> AROUND THE LEAGUE
          </p>
          <h1>
            Live NFL
            <br />
            <em>News.</em>
          </h1>
          <p>Latest headlines, roster moves, and game updates across all 32 clubs.</p>
        </div>
      </Reveal>

      <section className="section" style={{ paddingTop: 0, paddingBottom: 70 }}>
        <NewsFeed limit={24} showTeamFilter />
      </section>
    </main>
  );
}
