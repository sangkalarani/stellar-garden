export default function Toast({ message, type = 'info' }) {
  if (!message) return null;
  const cls = type === 'error' ? 'sg-toast--error' : type === 'success' ? 'sg-toast--success' : '';
  return (
    <div className={`sg-toast ${cls}`} role="status" aria-live="polite">
      {message}
    </div>
  );
}
