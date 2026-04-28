export default function ConnectScreen({ checking, freighterReady, loading, onConnect }) {
  if (checking) {
    return (
      <div className="sg-center">
        <p style={{ color: 'var(--text-muted)' }}>Looking for Freighter…</p>
      </div>
    );
  }

  if (!freighterReady) {
    return (
      <div className="sg-center">
        <span className="sg-center-icon">🔌</span>
        <h2 className="sg-center-title">Freighter Wallet Required</h2>
        <p className="sg-center-text">
          Install the Freighter browser extension to connect your Stellar wallet and grow your cosmic garden.
        </p>
        <a
          className="sg-btn sg-btn--primary"
          href="https://www.freighter.app/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Get Freighter →
        </a>
        <p className="sg-center-hint">
          After installing, refresh this page and switch Freighter to <strong>Testnet</strong>.
        </p>
      </div>
    );
  }

  return (
    <div className="sg-center">
      <span className="sg-center-icon">✨</span>
      <h2 className="sg-center-title">Welcome, Gardener</h2>
      <p className="sg-center-text">
        Connect your Freighter wallet to plant a seed among the stars and watch it bloom on-chain.
      </p>
      <button
        className="sg-btn sg-btn--primary"
        onClick={onConnect}
        disabled={loading}
      >
        {loading ? 'Connecting…' : 'Connect Wallet'}
      </button>
    </div>
  );
}
