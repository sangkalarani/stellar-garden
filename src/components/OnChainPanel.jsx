function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  } catch {
    return '—';
  }
}

export default function OnChainPanel({ flower }) {
  return (
    <div className="sg-card sg-onchain">
      <div className="sg-onchain-head">
        <p className="sg-onchain-title">On-Chain Data</p>
        <span className="sg-onchain-dot" title="Live from Stellar Testnet" />
      </div>
      <div className="sg-onchain-grid">
        <span className="sg-onchain-key">Phase</span>
        <span className="sg-onchain-val">{flower.phase}</span>
        <span className="sg-onchain-key">Waters</span>
        <span className="sg-onchain-val">{flower.waters}</span>
        <span className="sg-onchain-key">Type</span>
        <span className="sg-onchain-val">{flower.type || '—'}</span>
        <span className="sg-onchain-key">Planted</span>
        <span className="sg-onchain-val">{formatDate(flower.planted)}</span>
      </div>
    </div>
  );
}
