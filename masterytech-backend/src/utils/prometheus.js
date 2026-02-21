import client from "prom-client";

/**
 * PROMETHEUS METRICS REGISTRY
 */

const register = new client.Registry();
client.collectDefaultMetrics({ register });

/* ---------- COUNTERS ---------- */

export const aiCallsCounter = new client.Counter({
  name: "masterytech_ai_calls_total",
  help: "Total AI calls made",
});

export const aiFailuresCounter = new client.Counter({
  name: "masterytech_ai_failures_total",
  help: "Total AI failures",
});

export const masteryUpdatesCounter = new client.Counter({
  name: "masterytech_mastery_updates_total",
  help: "Total mastery updates",
});

export const mockEvaluationsCounter = new client.Counter({
  name: "masterytech_mock_evaluations_total",
  help: "Total mock test evaluations",
});

export const decayRunsCounter = new client.Counter({
  name: "masterytech_decay_runs_total",
  help: "Total decay cycles executed",
});

export const redisCacheHits = new client.Counter({
  name: "masterytech_redis_cache_hits_total",
  help: "Redis cache hits",
});

export const redisCacheMisses = new client.Counter({
  name: "masterytech_redis_cache_misses_total",
  help: "Redis cache misses",
});

/* ---------- HISTOGRAM ---------- */

export const aiLatencyHistogram = new client.Histogram({
  name: "masterytech_ai_latency_ms",
  help: "AI response latency in milliseconds",
  buckets: [50, 100, 200, 300, 500, 800, 1200, 2000],
});

register.registerMetric(aiCallsCounter);
register.registerMetric(aiFailuresCounter);
register.registerMetric(masteryUpdatesCounter);
register.registerMetric(mockEvaluationsCounter);
register.registerMetric(decayRunsCounter);
register.registerMetric(redisCacheHits);
register.registerMetric(redisCacheMisses);
register.registerMetric(aiLatencyHistogram);

export async function getPrometheusMetrics() {
  return register.metrics();
}
