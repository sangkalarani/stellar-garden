export default function EmptyGarden({ loading, onPlant }) {
  return (
    <div className="sg-center">
      <span className="sg-center-icon">🪴</span>
      <h2 className="sg-center-title">Your garden is empty</h2>
      <p className="sg-center-text">
        Plant your first seed on the Stellar blockchain. Each action is recorded on-chain via your wallet.
      </p>
      <button
        className="sg-btn sg-btn--plant"
        onClick={onPlant}
        disabled={loading}
      >
        {loading ? 'Planting…' : 'Plant a Seed 🌰'}
      </button>
    </div>
  );
}
