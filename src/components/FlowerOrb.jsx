import { FLOWER_VISUALS } from '../constants.js';

export default function FlowerOrb({ phase, pulse }) {
  const visual = FLOWER_VISUALS[phase] || FLOWER_VISUALS.seed;

  const style = {
    '--accent': visual.accent,
    '--core-bg': visual.core,
  };

  return (
    <div className={`sg-orb ${pulse ? 'sg-orb--pulse' : ''}`} style={style}>
      <div className="sg-orb-halo" />
      <div className="sg-orb-ring sg-orb-ring--1" />
      <div className="sg-orb-ring sg-orb-ring--2" />
      <div className="sg-orb-ring sg-orb-ring--3" />
      <span className="sg-orb-dot sg-orb-dot--1" />
      <span className="sg-orb-dot sg-orb-dot--2" />

      <div className="sg-orb-core">
        <span className="sg-orb-emoji">{visual.emoji}</span>
      </div>
    </div>
  );
}
