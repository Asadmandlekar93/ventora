import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Loading from "../components/Loading";
import ErrorBlock from "../components/ErrorBlock";
import HeatmapGrid from "../components/HeatmapGrid";

export default function Dashboard() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchSubjects() {
      try {
        const res = await api.get("/api/subjects");
        setSubjects(res.data);
      } catch (err) {
        setError("Failed to fetch subjects.");
      } finally {
        setLoading(false);
      }
    }

    fetchSubjects();
  }, []);

  if (loading) return <Loading text="Loading dashboard..." />;
  if (error) return <ErrorBlock message={error} />;

  return (
    <div>
      <h2>Dashboard</h2>
      <p>Welcome {user?.email}</p>
      <Link to="/analytics">Go to Analytics</Link>
      <br />
      <Link to="/competitive">Go to Competitive Ranking</Link>
      <br />
      <Link to="/career">Go to Career Intelligence</Link>
      <br />
      <Link to="/planner">Go to Study Planner</Link>

      {subjects.map((subject) => (
        <div key={subject.subjectId}>
          <h3>{subject.subjectName}</h3>
          <HeatmapGrid units={subject.units} />
        </div>
      ))}
    </div>
  );
}
