import type { Metadata } from 'next';
import { Reveal, RevealLink } from '@/components/Reveal';
import { FirstDownChallenge } from '@/components/game-day/FirstDownChallenge';

export const metadata: Metadata = {
  title: 'Game Day — NFL More Than a Game',
};

const RULES = [
  {
    title: 'Four downs',
    description:
      'The offense has four attempts, called downs, to advance at least 10 yards. Reaching that distance earns a new set of downs.',
    open: true,
  },
  {
    title: 'Scoring',
    description:
      'A touchdown earns six points, a field goal three, and a safety two. After a touchdown, teams can attempt a one-point kick or a two-point conversion.',
    open: false,
  },
  {
    title: 'Offense and defense',
    description:
      'The offense advances the ball by running or passing. The defense aims to stop the advance, force turnovers, or regain possession.',
    open: false,
  },
  {
    title: 'The game clock',
    description:
      'An NFL game has four quarters of 15 minutes of game-clock time. Stoppages, halftime and possible overtime extend the real event.',
    open: false,
  },
] as const;

const RESOURCES = [
  {
    href: 'https://www.nfl.com/schedules/',
    symbol: '▦',
    title: 'Schedule',
    description: 'Find the next kickoff.',
    cta: 'View schedule',
  },
  {
    href: 'https://www.nfl.com/scores/',
    symbol: '▥',
    title: 'Scores',
    description: 'Follow game results.',
    cta: 'View scores',
  },
  {
    href: 'https://www.nfl.com/videos/',
    symbol: '▷',
    title: 'Highlights',
    description: 'Relive the biggest plays.',
    cta: 'Watch videos',
  },
  {
    href: 'https://www.nfl.com/standings/',
    symbol: '≡',
    title: 'Standings',
    description: 'See how teams rank.',
    cta: 'View standings',
  },
] as const;

export default function GameDayPage() {
  return (
    <main id="main" data-page="game">
      <section className="game-hero">
        <div className="container game-hero-content">
          <p className="eyebrow hero-in">
            <span /> THE GAME DAY EXPERIENCE
          </p>
          <h1 className="hero-in">
            Every yard.
            <br />
            <em>Every play.</em>
          </h1>
          <p className="hero-in">
            Get closer to the action, from the first down to the final whistle.
          </p>
          <div className="hero-actions hero-in">
            <a className="button button-primary" href="https://www.nfl.com/schedules/">
              Official schedule
            </a>
            <a className="button hero-secondary" href="#play">
              Try the first-down challenge
            </a>
          </div>
        </div>
      </section>

      <section className="container section" id="play">
        <Reveal as="div" className="section-heading">
          <div>
            <p className="eyebrow">
              <span /> LEARN BY PLAYING
            </p>
            <h2>Four downs. Ten yards.</h2>
          </div>
          <p>Move the ball at least 10 yards in four downs to earn a new first down. Try a few plays below.</p>
        </Reveal>

        <FirstDownChallenge />
      </section>

      <section className="container section rule-section" id="guide">
        <Reveal as="div" className="section-heading">
          <div>
            <p className="eyebrow">
              <span /> FOOTBALL ESSENTIALS
            </p>
            <h2>Know the game.</h2>
          </div>
          <p>Open each topic to discover the rules behind the action.</p>
        </Reveal>

        <div className="rules-grid">
          {RULES.map((rule) => (
            <Reveal key={rule.title} as="details" className="rule-card glass" open={rule.open}>
              <summary>
                <span>{rule.title}</span>
                <span className="rule-plus" aria-hidden="true" />
              </summary>
              <p>{rule.description}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container section" id="highlights">
        <Reveal as="div" className="section-heading">
          <div>
            <p className="eyebrow">
              <span /> THE OFFICIAL NFL EXPERIENCE
            </p>
            <h2>Stay in the action.</h2>
          </div>
          <p>Follow the latest information directly from NFL.com.</p>
        </Reveal>

        <div className="resource-grid">
          {RESOURCES.map((item) => (
            <RevealLink key={item.title} href={item.href} external className="resource glass">
              <span className="resource-symbol" aria-hidden="true">
                {item.symbol}
              </span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <span className="text-link">{item.cta}</span>
            </RevealLink>
          ))}
        </div>
      </section>
    </main>
  );
}
