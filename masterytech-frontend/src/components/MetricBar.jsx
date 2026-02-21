export default function MetricBar({ label, value }) {
  return (
    <div className="metric">
      <div className="metric-header">
        <span>{label}</span>
        <span>{Math.round(value)}%</span>
      </div>

      <div className="metric-bar">
        <div className="metric-fill" style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
