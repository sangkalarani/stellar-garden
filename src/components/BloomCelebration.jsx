import { useMemo } from 'react';

const PETAL_EMOJIS = ['🌸', '🌺', '🌷', '✨', '💮'];

function PetalShower({ count = 24 }) {
  const petals = useMemo(() => (
    Array.from({ length: count }, (_, i) => {
      const left = Math.random() * 100;
      const duration = 5 + Math.random() * 5;
      const delay = Math.random() * 4;
      const size = 0.9 + Math.random() * 0.9;
      const emoji = PETAL_EMOJIS[i % PETAL_EMOJIS.length];
      return { left, duration, delay, size, emoji, id: i };
    })
  ), [count]);

  return (
    <div className="sg-petals" aria-hidden="true">
      {petals.map(p => (
        <span
          key={p.id}
          className="sg-petal"
          style={{
            left: `${p.left}%`,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            fontSize: `${p.size}rem`,
          }}
        >
          {p.emoji}
        </span>
      ))}
    </div>
  );
}

export default function BloomCelebration() {
  return (
    <>
      <PetalShower />
      <div className="sg-bloom">
        <h3 className="sg-bloom-title">🎉 Achievement Unlocked — Full Bloom</h3>
        <p className="sg-bloom-text">
          Your flower now radiates across the cosmos. This milestone is permanently recorded on the Stellar
          blockchain, forever tied to your wallet.
        </p>
      </div>
    </>
  );
}
