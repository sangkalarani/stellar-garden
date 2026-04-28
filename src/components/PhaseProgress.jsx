import { Fragment } from 'react';
import { FLOWER_VISUALS, PHASES, WATERS_TO_ADVANCE } from '../constants.js';

export default function PhaseProgress({ phase, waters }) {
  const visual = FLOWER_VISUALS[phase] || FLOWER_VISUALS.seed;
  const phaseIndex = PHASES.indexOf(phase);
  const watersNeeded = WATERS_TO_ADVANCE * (phaseIndex + 1);
  const isBloom = phase === 'bloom';
  const progress = isBloom ? 100 : ((waters % WATERS_TO_ADVANCE) / WATERS_TO_ADVANCE) * 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem', width: '100%' }}>
      <div className="sg-phase-label" style={{ '--accent': visual.accent }}>
        <h2 className="sg-phase-name">{visual.label}</h2>
        <p className="sg-phase-desc">{visual.description}</p>
      </div>

      {!isBloom && (
        <div className="sg-progress" style={{ '--accent': visual.accent }}>
          <div className="sg-progress-meta">
            <span>💧 {waters} watered</span>
            <span>Next phase at {watersNeeded}</span>
          </div>
          <div className="sg-progress-track">
            <div className="sg-progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <div className="sg-timeline">
        {PHASES.map((p, i) => {
          const nodeVisual = FLOWER_VISUALS[p];
          const isActive = i <= phaseIndex;
          const isCurrent = p === phase;
          const classes = [
            'sg-timeline-node',
            isActive ? 'sg-timeline-node--active' : '',
            isCurrent ? 'sg-timeline-node--current' : '',
          ].filter(Boolean).join(' ');

          const nextVisual = FLOWER_VISUALS[PHASES[i + 1]];
          const linkActive = i < phaseIndex;

          return (
            <Fragment key={p}>
              <div
                className={classes}
                style={{ '--node-color': nodeVisual.accent }}
                title={nodeVisual.label}
              >
                {nodeVisual.emoji}
              </div>
              {i < PHASES.length - 1 && (
                <div
                  className={`sg-timeline-link ${linkActive ? 'sg-timeline-link--active' : ''}`}
                  style={{ '--from': nodeVisual.accent, '--to': nextVisual?.accent }}
                />
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
