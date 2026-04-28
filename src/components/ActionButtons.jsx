export default function ActionButtons({ phase, loading, onWater, onReset }) {
  return (
    <div className="sg-actions">
      {phase !== 'bloom' && (
        <button
          className="sg-btn sg-btn--water"
          onClick={onWater}
          disabled={loading}
        >
          {loading ? 'Watering…' : 'Water 💧'}
        </button>
      )}
      <button
        className="sg-btn sg-btn--ghost"
        onClick={onReset}
        disabled={loading}
      >
        Reset Garden
      </button>
    </div>
  );
}
