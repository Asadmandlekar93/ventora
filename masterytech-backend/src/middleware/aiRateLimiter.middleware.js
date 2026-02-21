import rateLimit from "express-rate-limit";

/**
 * AI ROUTE RATE LIMITER
 * 10 requests per minute per IP
 */

export const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: "AI rate limit exceeded. Try again in 1 minute.",
});
