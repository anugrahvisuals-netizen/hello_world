'use client';

import { useRef, useState } from 'react';
import { Reveal } from '@/components/Reveal';

const DOWN_NAMES = ['1st', '2nd', '3rd', '4th'] as const;

// Fixed, simplified practice outcomes so the exercise is repeatable.
const OUTCOMES: Record<'run' | 'pass', readonly number[]> = {
  run: [3, 2, 2, 2],
  pass: [5, 0, 6, 0],
};

type PlayKind = keyof typeof OUTCOMES;

export function FirstDownChallenge() {
  const [down, setDown] = useState(1);
  const [yards, setYards] = useState(0);
  const [finished, setFinished] = useState(false);
  const [feedback, setFeedback] = useState('Choose a play to begin. Simplified practice scenario.');
  const runButtonRef = useRef<HTMLButtonElement>(null);

  const downLabel =
    yards >= 10 ? 'First down!' : finished ? 'Turnover' : `${DOWN_NAMES[down - 1]} & ${10 - yards}`;

  const ballLeft = `${8 + Math.min(yards, 10) * 8.4}%`;

  const handlePlay = (kind: PlayKind) => {
    if (finished) return;
    const gained = OUTCOMES[kind][down - 1];
    const nextYards = yards + gained;
    const message =
      gained === 0
        ? 'Incomplete pass. No yards gained.'
        : `${kind === 'run' ? 'Run' : 'Pass'} gains ${gained} ${gained === 1 ? 'yard.' : 'yards.'}`;

    setYards(nextYards);

    if (nextYards >= 10) {
      setFinished(true);
      setFeedback(`${message} First down earned! Reset to play again.`);
    } else if (down === 4) {
      setFinished(true);
      setFeedback(`${message} Turnover on downs. Reset and try another combination.`);
    } else {
      setDown((prev) => prev + 1);
      setFeedback(`${message} ${10 - nextYards} yards to go.`);
    }
  };

  const handleReset = () => {
    setDown(1);
    setYards(0);
    setFinished(false);
    setFeedback('Choose a play to begin. Simplified practice scenario.');
    runButtonRef.current?.focus();
  };

  return (
    <Reveal as="div" className="play-panel glass">
      <div className="play-top">
        <div>
          <span className="small-label">CURRENT DOWN</span>
          <strong id="down-display">{downLabel}</strong>
        </div>
        <div>
          <span className="small-label">YARDS GAINED</span>
          <strong id="yards-display">{yards}</strong>
        </div>
        <button className="button button-outline" id="reset-play" type="button" onClick={handleReset}>
          Reset
        </button>
      </div>

      <div className="field-wrap">
        <div
          className="field"
          role="img"
          id="field"
          aria-label={`Football field: ${yards} yards gained toward a ten-yard target`}
        >
          <div className="field-yardlines" />
          <div className="first-down-line">
            <span>FIRST DOWN</span>
          </div>
          <div className="ball" id="ball" aria-hidden="true" style={{ left: ballLeft }}>
            <span>◈</span>
          </div>
          <div className="field-number field-start">0</div>
          <div className="field-number field-end">10</div>
        </div>
      </div>

      <div className="play-controls">
        <button
          ref={runButtonRef}
          className="button button-primary"
          data-play="run"
          type="button"
          disabled={finished}
          onClick={() => handlePlay('run')}
        >
          Run play
        </button>
        <button
          className="button button-outline"
          data-play="pass"
          type="button"
          disabled={finished}
          onClick={() => handlePlay('pass')}
        >
          Pass play
        </button>
        <span id="play-feedback" role="status" aria-live="polite">
          {feedback}
        </span>
      </div>
    </Reveal>
  );
}
