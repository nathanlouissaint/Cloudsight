import express from "express";
import cors from "cors";
import compression from "compression";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { httpLogger } from "./config/logger";

import authRoutes from "./routes/auth.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import costsRoutes from "./routes/costs.routes";
import budgetRoutes from "./routes/budget.routes";
import forecastRoutes from "./routes/forecast.routes";
import alertsRoutes from "./routes/alerts.routes";
import reportsRoutes from "./routes/reports.routes";
import awsRoutes from "./routes/aws.routes";
import analyticsRoutes from "./routes/analytics.routes";
import accountRoutes from "./routes/account.routes";
import serviceAnalyticsRoutes from "./routes/service-analytics.routes";
import healthRoutes, { readinessHandler } from "./routes/health.routes";
import spendGuardAnalysisRoutes from "./routes/spend-guard-analysis.routes";
import websiteAuditLeadRoutes from "./routes/website-audit-lead.routes";
import paidAuditRoutes from "./routes/paid-audit.routes";
import paidAuditAdminRoutes from "./routes/paid-audit-admin.routes";

import {
  errorHandler,
  notFoundHandler,
} from "./middleware/error.middleware";

const app = express();

app.set("trust proxy", false);

app.use(httpLogger);

app.use(helmet());

app.use(compression());

app.use(
  (req, res, next) => {
    if (req.path === '/api/audit/leads') {
      const origin = process.env.PAID_AUDIT_FRONTEND_ORIGIN
      if (!origin || req.get('Origin') !== origin) return res.sendStatus(403)
      return cors({ origin, credentials: false, methods: ['POST'], allowedHeaders: ['Content-Type'] })(req, res, next)
    }
    return cors({ origin: process.env.CORS_ORIGIN ?? '*', credentials: true })(req, res, next)
  }
);

app.use(
  express.json({
    limit: "1mb",
  })
);

app.use(
  express.urlencoded({
    extended: true,
    limit: "1mb",
  })
);

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    skip: (req) => req.method === "POST" && req.path === "/api/audit/leads",
    standardHeaders: true,
    legacyHeaders: false,
  })
);

app.get("/healthz", readinessHandler);
app.use("/health", healthRoutes);

app.use("/auth", authRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/costs", costsRoutes);
app.use("/budget", budgetRoutes);
app.use("/forecast", forecastRoutes);
app.use("/alerts", alertsRoutes);
app.use("/reports", reportsRoutes);
app.use("/aws", awsRoutes);
app.use("/analytics", analyticsRoutes);
app.use("/analytics/accounts", accountRoutes);
app.use("/analytics/services", serviceAnalyticsRoutes);
app.use("/spend-guard", spendGuardAnalysisRoutes);
app.use("/website-audit", websiteAuditLeadRoutes);
app.use("/api/audit", paidAuditRoutes);
app.use("/api/admin", paidAuditAdminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
