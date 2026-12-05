import type { Request, RequestHandler } from "express";
import type { AppConfig } from "../config.js";
import { HttpError, asyncHandler } from "../http/errors.js";
import { SESSION_COOKIE, verifySession, type SessionUser } from "./sessionToken.js";

declare global {
  namespace Express {
    interface Request {
      user?: SessionUser;
    }
  }
}

export const SESSION_REQUIRED = "Sesión vencida o inexistente";
export const FOREIGN_ORIGIN = "Origen no permitido";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function requireUser(config: AppConfig): RequestHandler {
  return asyncHandler(async (req, _res, next) => {
    const user = await verifySession(req.cookies?.[SESSION_COOKIE], config.sessionSecret);
    if (!user || !config.allowedEmails.has(user.email)) throw new HttpError(401, SESSION_REQUIRED);
    req.user = user;
    next();
  });
}

export function currentUser(req: Request): SessionUser {
  if (!req.user) throw new HttpError(401, SESSION_REQUIRED);
  return req.user;
}

export function checkOrigin({ publicUrl }: AppConfig): RequestHandler {
  return (req, _res, next) => {
    const origin = req.get("origin");
    const foreign = MUTATING_METHODS.has(req.method) && origin !== undefined && origin !== publicUrl;
    next(foreign ? new HttpError(403, FOREIGN_ORIGIN) : undefined);
  };
}
