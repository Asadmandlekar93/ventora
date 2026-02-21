import { useEffect, useState } from "react";
import api from "../api/axios";
import Loading from "../components/Loading";
import ErrorBlock from "../components/ErrorBlock";

export default function Competitive() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchPercentile() {
      try {
        const res = await api.get("/api/competitive/percentile");
        setData(res.data);
      } catch {
        setError("Failed to load competitive data.");
      } finally {
        setLoading(false);
      }
    }

    fetchPercentile();
  }, []);

  if (loading) return <Loading text="Loading competitive..." />;
  if (error) return <ErrorBlock message={error} />;
  if (data?.message) return <ErrorBlock message={data.message} />;

  return (
    <div>
      <h2>Competitive Ranking</h2>

      <p>
        Rank <strong>{data.rank}</strong> out of{" "}
        <strong>{data.totalStudents}</strong>
      </p>

      <div className="percentile-bar">
        <div className="percentile-fill" style={{ width: `${data.percentile}%` }} />
      </div>

      <p className="percentile-value">{data.percentile}% Percentile</p>

      <div
        className={`category-badge ${data.category
          .replace(/\s/g, "")
          .toLowerCase()}`}
      >
        {data.category}
      </div>
    </div>
  );
}
