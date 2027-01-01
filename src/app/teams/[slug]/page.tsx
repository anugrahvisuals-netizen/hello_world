import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { CSSProperties } from 'react';
import { NewsFeed } from '@/components/NewsFeed';
import { TeamDetailActions } from '@/components/teams/TeamDetailActions';
import { ALL_TEAMS, getTeamLogoUrl } from '@/data/teams';

export function generateStaticParams() {
  return ALL_TEAMS.map((team) => ({ slug: team.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const team = ALL_TEAMS.find((item) => item.slug === slug);
  if (!team) return { title: 'Team Not Found — NFL More Than a Game' };

  return {
    title: `${team.city} ${team.nickname} — NFL More Than a Game`,
    description: `${team.city} ${team.nickname} (${team.conference} ${team.division} Division) team hub.`,
  };
}

export default async function TeamDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const team = ALL_TEAMS.find((item) => item.slug === slug);
  if (!team) notFound();

  const divisionRivals = ALL_TEAMS.filter(
    (item) =>
      item.conference === team.conference &&
      item.division === team.division &&
      item.abbr !== team.abbr
  );

  return (
    <main id="main" className="container team-detail-page">
      <section
        className="team-detail-hero glass"
        style={{ '--team-color': team.color } as CSSProperties}
      >
        <div className="team-detail-badge">
          <img
            src={getTeamLogoUrl(team.abbr)}
            alt={`${team.city} ${team.nickname} logo`}
            width={110}
            height={110}
          />
        </div>
        <div className="team-detail-info">
          <p className="eyebrow">
            <span /> {team.conference} · {team.division.toUpperCase()} DIVISION
          </p>
          <h1>
            {team.city}
            <br />
            <em>{team.nickname}</em>
          </h1>
          <p className="team-detail-summary">
            Representing {team.city} in the {team.conference} {team.division}. Save this club to your
            account favorites or explore their division rivals below.
          </p>
          <TeamDetailActions abbr={team.abbr} slug={team.slug} />
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <span /> {team.conference} {team.division.toUpperCase()}
            </p>
            <h2>Division rivals.</h2>
          </div>
          <p>Other clubs competing in the {team.conference} {team.division} Division.</p>
        </div>

        <div className="division-rivals">
          {divisionRivals.map((rival) => (
            <Link
              key={rival.abbr}
              href={`/teams/${rival.slug}`}
              className="rival-card glass"
              style={{ '--team-color': rival.color } as CSSProperties}
            >
              <span className="team-emblem">
                <img
                  src={getTeamLogoUrl(rival.abbr)}
                  alt={`${rival.city} ${rival.nickname} logo`}
                  width={30}
                  height={30}
                />
              </span>
              <div>
                <span className="team-city">{rival.city}</span>
                <strong className="team-nickname">{rival.nickname}</strong>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <span /> LIVE TEAM NEWS
            </p>
            <h2>{team.nickname} headlines.</h2>
          </div>
          <Link href="/news" className="stat-link">
            All NFL news
          </Link>
        </div>

        <NewsFeed
          initialTeam={team.abbr}
          limit={6}
          emptyMessage={`No recent headlines mentioning the ${team.city} ${team.nickname} right now. Check All NFL News for league-wide updates.`}
        />
      </section>
    </main>
  );
}
