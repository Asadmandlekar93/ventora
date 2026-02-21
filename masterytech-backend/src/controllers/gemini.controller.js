/**
 * ENTERPRISE GEMINI CONTROLLER
 * ----------------------------------------
 * - Strict JSON only
 * - Zod schema validation
 * - 1 retry on failure
 * - Markdown stripping
 * - Guard system prompt
 * - Latency + failure logging
 */

import { GoogleGenerativeAI } from "@google/generative-ai";
import crypto from "crypto";
import logger from "../utils/logger.js";
import { recordAiCall } from "../utils/metrics.js";
import redisClient, { isRedisReady } from "../config/redis.js";
import {
  aiCallsCounter,
  aiFailuresCounter,
  aiLatencyHistogram,
  redisCacheHits,
  redisCacheMisses,
} from "../utils/prometheus.js";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: process.env.GEMINI_MODEL || "gemini-1.5-flash",
});

const SYSTEM_GUARD = `
You are an academic AI engine.
Return strictly valid JSON.
Do not include markdown.
Do not include explanation outside JSON.
If unsure, return empty valid JSON structure.
`;

function stripMarkdown(text) {
  return text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();
}

async function execute(prompt) {
  aiCallsCounter.inc();
  return model.generateContent({
    contents: [
      {
        role: "user",
        parts: [{ text: SYSTEM_GUARD + "\n" + prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.3,
      maxOutputTokens: parseInt(process.env.AI_MAX_TOKENS) || 1500,
      responseMimeType: "application/json",
    },
  });
}

/**
 * callGeminiJSON
 * @param {string} prompt
 * @param {ZodSchema} schema
 */
export async function callGeminiJSON(prompt, schema) {
  const start = Date.now();
  const cacheKey = crypto
    .createHash("sha256")
    .update(prompt)
    .digest("hex");

  if (isRedisReady()) {
    const cached = await redisClient.get(cacheKey);
    if (cached) {
      redisCacheHits.inc();
      return schema.parse(JSON.parse(cached));
    }
    redisCacheMisses.inc();
  }

  try {
    const result = await execute(prompt);

    const raw = stripMarkdown(result.response.text());

    const parsed = JSON.parse(raw);

    const validated = schema.parse(parsed);

    if (isRedisReady()) {
      await redisClient.setEx(
        cacheKey,
        300,
        JSON.stringify(parsed)
      );
    }

    const latency = Date.now() - start;
    recordAiCall(latency, false);
    aiLatencyHistogram.observe(latency);
    logger.info(`Gemini success | ${latency}ms`);

    return validated;

  } catch (err) {
    logger.warn("Gemini first attempt failed. Retrying once...");

    try {
      const retryResult = await execute(
        prompt + "\nReturn strictly valid JSON only."
      );

      const rawRetry = stripMarkdown(retryResult.response.text());

      const parsedRetry = JSON.parse(rawRetry);

      const validatedRetry = schema.parse(parsedRetry);

      if (isRedisReady()) {
        await redisClient.setEx(
          cacheKey,
          300,
          JSON.stringify(parsedRetry)
        );
      }

      const latency = Date.now() - start;
      recordAiCall(latency, false);
      aiLatencyHistogram.observe(latency);
      logger.info(`Gemini success after retry | ${latency}ms`);

      return validatedRetry;

    } catch (retryErr) {
      const latency = Date.now() - start;
      recordAiCall(latency, true);
      aiFailuresCounter.inc();
      aiLatencyHistogram.observe(latency);
      logger.error("Gemini failed after retry.");
      throw new Error("AI temporarily unavailable");
    }
  }
}
