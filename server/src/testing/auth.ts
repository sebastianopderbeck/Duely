import type { Express } from "express";
import type { Server } from "node:http";
import request from "supertest";
import { beforeAll } from "vitest";
import type { AppConfig } from "../config.js";
import { SESSION_COOKIE, signSession, type SessionUser } from "../auth/sessionToken.js";
import { withLocalServer } from "./localServer.js";
import { TEST_CONFIG, TEST_EMAIL } from "./config.js";

const TEST_USER: SessionUser = { email: TEST_EMAIL, name: "Usuaria de Prueba" };
const TEST_SESSION_ISSUED_AT = new Date("2099-01-01T00:00:00.000Z");

export const sessionCookieFor = async (user: SessionUser = TEST_USER, config: AppConfig = TEST_CONFIG): Promise<string> =>
  `${SESSION_COOKIE}=${await signSession(user, config.sessionSecret, TEST_SESSION_ISSUED_AT)}`;

type Method = "get" | "post" | "put" | "patch" | "delete";

export type AuthedApi = Record<Method, (url: string) => request.Test>;

export interface AuthedSession {
  api: AuthedApi;
  server: Server;
}

const authedApi = (server: Server, cookie: string): AuthedApi => ({
  get: (url) => request(server).get(url).set("Cookie", cookie),
  post: (url) => request(server).post(url).set("Cookie", cookie),
  put: (url) => request(server).put(url).set("Cookie", cookie),
  patch: (url) => request(server).patch(url).set("Cookie", cookie),
  delete: (url) => request(server).delete(url).set("Cookie", cookie),
});

export function withAuthedApi(app: Express): AuthedSession {
  const session = {} as AuthedSession;
  const local = withLocalServer(app);
  beforeAll(async () => {
    session.server = local.server;
    session.api = authedApi(local.server, await sessionCookieFor());
  });
  return session;
}
