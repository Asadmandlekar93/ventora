import { useEffect, useState } from "react";
import api from "../api/axios";
import Loading from "../components/Loading";
import ErrorBlock from "../components/ErrorBlock";

export default function Career() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchCareer() {
      try {
        const res = await api.get("/api/career/analyze");
        setData(res.data);
      } catch {
        setError("Failed to load career insights.");
      } finally {
        setLoading(false);
      }
    }

    fetchCareer();
  }, []);

  if (loading) return <Loading text="Loading career insights..." />;
  if (error) return <ErrorBlock message={error} />;

  if (data?.message) {
    return <div>{data.message}</div>;
  }

  return (
    <div>
      <h2>Career Intelligence</h2>

      <h3>Strength Summary</h3>
      <p>{data.strengthSummary}</p>

      <h3>Suggested Careers</h3>
      <ul>
        {data.suggestedCareers.map((career, index) => (
          <li key={index}>{career}</li>
        ))}
      </ul>

      <h3>Improvement Areas</h3>
      <ul>
        {data.improvementAreas.map((area, index) => (
          <li key={index}>{area}</li>
        ))}
      </ul>
    </div>
  );
}
