import helmet from "helmet";
import rateLimit from "express-rate-limit";

export function securityMiddleware(app) {
  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );

  app.disable("x-powered-by");
}

export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
});
