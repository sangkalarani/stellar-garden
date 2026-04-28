export default function WaterDrop({ show }) {
  if (!show) return null;
  return (
    <div className="sg-drop" aria-hidden="true">
      <span className="sg-drop-emoji">💧</span>
    </div>
  );
}
