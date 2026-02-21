import { useEffect, useState } from "react";
import api from "../api/axios";
import Loading from "../components/Loading";
import ErrorBlock from "../components/ErrorBlock";
import {
  Chart as ChartJS,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip);

export default function Analytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchPerformance() {
      try {
        const res = await api.get("/api/performance/predict");
        setData(res.data);
      } catch {
        setError("Failed to load analytics.");
      } finally {
        setLoading(false);
      }
    }

    fetchPerformance();
  }, []);

  if (loading) return <Loading text="Loading analytics..." />;
  if (error) return <ErrorBlock message={error} />;
  if (data?.message) return <ErrorBlock message={data.message} />;

  const coreScoresData = {
    labels: ["Mastery", "Stability"],
    datasets: [
      {
        data: [data.masteryAverage, data.stabilityAverage],
        backgroundColor: ["#6366f1", "#10b981"],
      },
    ],
  };

  const dynamicsData = {
    labels: ["Velocity", "Consistency", "Variance"],
    datasets: [
      {
        data: [
          Math.max(0, (data.velocity + 1) * 50),
          data.consistencyScore * 100,
          data.masteryVariance * 100,
        ],
        backgroundColor: ["#6366f1", "#10b981", "#f59e0b"],
      },
    ],
  };

  const baseOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "rgba(15, 23, 42, 0.95)",
        titleColor: "#e5e7eb",
        bodyColor: "#e5e7eb",
        borderColor: "rgba(99, 102, 241, 0.4)",
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        ticks: { color: "#e5e7eb" },
        grid: { color: "rgba(148, 163, 184, 0.2)" },
      },
      y: {
        ticks: { color: "#e5e7eb" },
        grid: { color: "rgba(148, 163, 184, 0.2)" },
        beginAtZero: true,
        max: 100,
      },
    },
  };

  const horizontalOptions = {
    ...baseOptions,
    indexAxis: "y",
  };

  const riskPercent =
    data.riskLevel === "High" ? 85 : data.riskLevel === "Moderate" ? 55 : 25;

  return (
    <div>
      <h2>Performance Analytics</h2>

      <div style={{ marginBottom: "2rem" }}>
        <h3>Core Scores</h3>
        <Bar data={coreScoresData} options={baseOptions} />
      </div>

      <div style={{ marginBottom: "2rem" }}>
        <h3>Learning Dynamics</h3>
        <Bar data={dynamicsData} options={horizontalOptions} />
      </div>

      <div style={{ marginBottom: "1rem" }}>
        <h3>Risk Indicator</h3>
        <div
          style={{
            width: "100%",
            height: "12px",
            borderRadius: "999px",
            background: "rgba(148, 163, 184, 0.2)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${riskPercent}%`,
              height: "100%",
              background:
                data.riskLevel === "High"
                  ? "#ef4444"
                  : data.riskLevel === "Moderate"
                    ? "#f97316"
                    : "#10b981",
              transition: "width 0.25s ease",
            }}
          />
        </div>
      </div>

      <div>
        <h3>Forecast</h3>
        <p>
          <strong>Predicted Score:</strong> {data.predictedScore}
        </p>
        <p>
          <strong>Risk Level:</strong> {data.riskLevel}
        </p>
        <p>
          <strong>Forecast:</strong> {data.improvementForecast}
        </p>
      </div>
    </div>
  );
}
