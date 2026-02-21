import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/axios";
import Loading from "../components/Loading";
import ErrorBlock from "../components/ErrorBlock";
import MetricBar from "../components/MetricBar";

export default function Workspace() {
  const { unitId } = useParams();

  const [lesson, setLesson] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [result, setResult] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function fetchLesson() {
    setLoading(true);
    setError(null);
    setResult(null);
    setSelectedIndex(null);

    try {
      const res = await api.post("/api/ai/learn", {
        unitId,
        explanationLevel: 3,
      });

      setLesson(res.data);
    } catch {
      setError("Failed to load lesson.");
    } finally {
      setLoading(false);
    }
  }

  async function submitAnswer() {
    if (selectedIndex === null) return;

    try {
      const res = await api.post("/api/checkpoint/evaluate", {
        unitId,
        selectedIndex,
        correctIndex: lesson.checkpoint.correctIndex,
        conceptTags: lesson.checkpoint.conceptTags,
      });

      setResult(res.data);
      setMetrics({
        mastery: res.data.mastery,
        stability: res.data.stability,
        confidence: res.data.confidence,
        learningState: res.data.learningState,
      });
    } catch {
      setError("Evaluation failed.");
    }
  }

  useEffect(() => {
    fetchLesson();
  }, [unitId]);

  if (loading) return <Loading text="Loading lesson..." />;
  if (error) return <ErrorBlock message={error} />;

  return (
    <div>
      <h2>Workspace</h2>
      <p>Unit ID: {unitId}</p>

      {lesson && (
        <>
          <h3>Explanation</h3>
          <p>{lesson.explanation}</p>

          <h4>Example</h4>
          <p>{lesson.example}</p>

          <h4>Analogy</h4>
          <p>{lesson.analogy}</p>

          <h4>Real World Application</h4>
          <p>{lesson.realWorldApplication}</p>

          <hr />

          <h3>Checkpoint</h3>
          <p>{lesson.checkpoint.question}</p>

          {lesson.checkpoint.options.map((opt, idx) => (
            <div key={idx}>
              <label>
                <input
                  type="radio"
                  name="option"
                  value={idx}
                  onChange={() => setSelectedIndex(idx)}
                />
                {opt}
              </label>
            </div>
          ))}

          <br />
          <button onClick={submitAnswer}>Submit</button>

          {result && (
            <div style={{ marginTop: "20px" }}>
              <h4>{result.correct ? "Correct ✅" : "Incorrect ❌"}</h4>

              <p>Mastery: {result.mastery}</p>
              <p>Stability: {result.stability}</p>
              <p>Confidence: {result.confidence}</p>
              <p>Learning State: {result.learningState}</p>

              {metrics && (
                <div className="workspace-panel">
                  <div
                    className={`workspace-state ${metrics.learningState.toLowerCase()}`}
                  >
                    {metrics.learningState}
                  </div>

                  <MetricBar label="Mastery" value={metrics.mastery} />
                  <MetricBar label="Stability" value={metrics.stability} />
                  <MetricBar label="Confidence" value={metrics.confidence} />
                </div>
              )}

              <button onClick={fetchLesson}>Next Explanation</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
