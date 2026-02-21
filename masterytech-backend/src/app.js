import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import { securityMiddleware, apiLimiter } from "./middleware/security.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import checkpointRoutes from "./routes/checkpoint.routes.js";
import mockTestRoutes from "./routes/mockTest.routes.js";
import performanceRoutes from "./routes/performance.routes.js";
import competitiveRoutes from "./routes/competitive.routes.js";
import careerRoutes from "./routes/career.routes.js";
import plannerRoutes from "./routes/planner.routes.js";
import metricsRoutes from "./routes/metrics.routes.js";
import prometheusRoutes from "./routes/prometheus.routes.js";
import subjectsRoutes from "./routes/subjects.routes.js";

const app = express();
const allowedOrigin = process.env.CLIENT_URL;
const connectSrc = ["'self'", allowedOrigin].filter(Boolean).join(" ");

securityMiddleware(app);

app.use(
  cors({
    origin: allowedOrigin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use((req, res, next) => {
  res.setHeader(
    "Content-Security-Policy",
    `
    default-src 'self';
    script-src 'self';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data:;
    connect-src ${connectSrc};
    frame-ancestors 'none';
    object-src 'none';
    base-uri 'self';
    form-action 'self';
    `.replace(/\s{2,}/g, " ").trim()
  );
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Cross-Origin-Embedder-Policy", "require-corp");
  next();
});

app.use(express.json());
app.use(cookieParser());
app.use(apiLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/checkpoint", checkpointRoutes);
app.use("/api/mocktest", mockTestRoutes);
app.use("/api/performance", performanceRoutes);
app.use("/api/competitive", competitiveRoutes);
app.use("/api/career", careerRoutes);
app.use("/api/planner", plannerRoutes);
app.use("/api/metrics", metricsRoutes);
app.use("/api/subjects", subjectsRoutes);
app.use("/metrics", prometheusRoutes);

export default app;
