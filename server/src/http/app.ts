import express from "express";
import cookieParser from "cookie-parser";
import type { AppConfig } from "../config.js";
import { createAuthRouter } from "../auth/authRouter.js";
import { createGoogleAuthClient, type GoogleAuthClient } from "../auth/googleClient.js";
import { checkOrigin, requireUser } from "../auth/requireUser.js";
import { errorMiddleware, HttpError } from "./errors.js";
import { mediosRouter, tiposRouter } from "./routes/listas.js";
import { createGastosRouter } from "./routes/gastos.js";
import { createVencimientosRouter } from "./routes/vencimientos.js";
import { createDeudasRouter } from "./routes/deudas.js";

export interface AppDeps {
  google?: GoogleAuthClient;
  now?: () => Date;
}

export function createApp(
  config: AppConfig, { google = createGoogleAuthClient(config), now = () => new Date() }: AppDeps = {},
): express.Express {
  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/api", checkOrigin(config));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  app.use("/api/auth", createAuthRouter({ config, google }));
  app.use("/api", requireUser(config));
  app.use("/api/tipos", tiposRouter());
  app.use("/api/medios", mediosRouter());
  app.use("/api/gastos", createGastosRouter(now));
  app.use("/api/vencimientos", createVencimientosRouter(now));
  app.use("/api/deudas", createDeudasRouter(now));

  app.use("/api", (_req, _res, next) => next(new HttpError(404, "No encontrado")));
  app.use(errorMiddleware);
  return app;
}
