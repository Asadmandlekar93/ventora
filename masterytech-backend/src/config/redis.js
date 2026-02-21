import { createClient } from "redis";
import logger from "../utils/logger.js";

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
  socket: {
    connectTimeout: 2000,
    reconnectStrategy: () => false,
  },
});

redisClient.on("error", (err) => {
  logger.error(`Redis Error: ${err?.message || String(err)}`);
});

let redisReady = false;

try {
  await redisClient.connect();
  redisReady = true;
  logger.info("Redis connected");
} catch (err) {
  logger.warn(
    `Redis unavailable, continuing without cache: ${err?.message || String(err)}`
  );
}

export function isRedisReady() {
  return redisReady && redisClient.isReady;
}

export default redisClient;
