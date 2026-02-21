/**
 * SIMPLE IN-MEMORY METRICS STORE
 * Replaceable with Prometheus later.
 */

export const metrics = {
  aiCalls: 0,
  aiFailures: 0,
  aiLatencyTotal: 0,

  masteryUpdates: 0,
  mockEvaluations: 0,
  decayRuns: 0,
};

export function recordAiCall(latencyMs, failed = false) {
  metrics.aiCalls++;
  metrics.aiLatencyTotal += latencyMs;
  if (failed) metrics.aiFailures++;
}

export function recordMasteryUpdate() {
  metrics.masteryUpdates++;
}

export function recordMockEvaluation() {
  metrics.mockEvaluations++;
}

export function recordDecayRun() {
  metrics.decayRuns++;
}

export function getMetricsSnapshot() {
  const avgLatency =
    metrics.aiCalls === 0
      ? 0
      : metrics.aiLatencyTotal / metrics.aiCalls;

  return {
    ...metrics,
    avgAiLatency: Math.round(avgLatency),
    aiFailureRate:
      metrics.aiCalls === 0
        ? 0
        : Math.round(
            (metrics.aiFailures / metrics.aiCalls) * 100
          ),
  };
}
