import { useEffect, useState } from "react";
import api from "../api/axios";
import Loading from "../components/Loading";
import ErrorBlock from "../components/ErrorBlock";

export default function Planner() {
  const [plan, setPlan] = useState(null);
  const [version, setVersion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  async function generatePlan() {
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      const res = await api.get("/api/planner/generate");

      if (res.data?.message) {
        setMessage(res.data.message);
        setPlan(null);
        setVersion(null);
      } else {
        setPlan(res.data.weeklyPlan);
        setVersion(res.data.version);
      }
    } catch {
      setError("Failed to generate study plan.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    generatePlan();
  }, []);

  if (loading) return <Loading text="Generating study plan..." />;
  if (error) return <ErrorBlock message={error} />;

  if (message) return <div>{message}</div>;
  if (!plan) return <div>No study plan available.</div>;

  return (
    <div>
      <h2>Study Planner</h2>
      <p><strong>Version:</strong> {version}</p>

      {plan.map((dayPlan, index) => (
        <div key={index}>
          <h3>{dayPlan.day}</h3>
          <p><strong>Focus Units:</strong> {dayPlan.focusUnits.join(", ")}</p>
          <p><strong>Duration:</strong> {dayPlan.durationHours} hrs</p>
          <p><strong>Objective:</strong> {dayPlan.objective}</p>
        </div>
      ))}

      <br />
      <button onClick={generatePlan}>
        Regenerate Plan
      </button>
    </div>
  );
}
