import { getExplorerUrl } from '../stellar.js';

function truncate(addr) {
  if (!addr) return '';
  return `${addr.slice(0, 6)}…${addr.slice(-6)}`;
}

export default function WalletBar({ publicKey }) {
  return (
    <div className="sg-card sg-wallet">
      <div className="sg-wallet-left">
        <div className="sg-wallet-orb" />
        <div className="sg-wallet-text">
          <p className="sg-wallet-label">Connected Wallet</p>
          <p className="sg-wallet-addr" title={publicKey}>{truncate(publicKey)}</p>
        </div>
      </div>
      <a
        className="sg-wallet-link"
        href={getExplorerUrl(publicKey)}
        target="_blank"
        rel="noopener noreferrer"
      >
        Explorer ↗
      </a>
    </div>
  );
}
