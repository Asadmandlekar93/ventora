import { Link } from "react-router-dom";

function getColor(mastery) {
  if (mastery <= 30) return "heat-red";
  if (mastery <= 60) return "heat-orange";
  if (mastery <= 80) return "heat-yellow";
  return "heat-green";
}

function getStateClass(state) {
  switch (state) {
    case "DECLINING":
      return "state-declining";
    case "STABLE":
      return "state-stable";
    case "MASTERED":
      return "state-mastered";
    case "IMPROVING":
      return "state-improving";
    case "LEARNING":
      return "state-learning";
    case "ATTEMPTED":
      return "state-attempted";
    default:
      return "state-unseen";
  }
}

export default function HeatmapGrid({ units }) {
  return (
    <div className="heatmap-grid">
      {units.map((unit) => (
        <Link
          key={unit._id}
          to={`/workspace/${unit._id}`}
          className={`heat-cell ${getColor(unit.masteryPercentage)}`}
        >
          <div className="heat-top">
            <span className={`state-badge ${getStateClass(unit.learningState)}`}>
              {unit.learningState}
            </span>
          </div>
          <div className="heat-name">{unit.name}</div>
          <div className="heat-percent">{unit.masteryPercentage}%</div>
        </Link>
      ))}
    </div>
  );
}
