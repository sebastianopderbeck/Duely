import { describe, expect, it } from "vitest";
import express from "express";
import cookieParser from "cookie-parser";
import request from "supertest";
import { TEST_CONFIG, TEST_EMAIL } from "../testing/config.js";
import { sessionCookieFor } from "../testing/auth.js";
import { errorMiddleware } from "../http/errors.js";
import { withLocalServer } from "../testing/localServer.js";
import { FOREIGN_ORIGIN, SESSION_REQUIRED, checkOrigin, currentUser, requireUser } from "./requireUser.js";

const buildApp = () => {
  const app = express();
  app.use(cookieParser());
  app.use(checkOrigin(TEST_CONFIG));
  app.get("/abierta", (_req, res) => { res.json({ ok: true }); });
  app.post("/abierta", (_req, res) => { res.json({ ok: true }); });
  app.use(requireUser(TEST_CONFIG));
  app.get("/yo", (req, res) => { res.json(currentUser(req)); });
  app.use(errorMiddleware);
  return app;
};

const local = withLocalServer(buildApp());

describe("requireUser", () => {
  it("sin cookie responde 401", async () => {
    const res = await request(local.server).get("/yo");
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: SESSION_REQUIRED });
  });

  it("con una sesión válida deja pasar con el mail y el nombre", async () => {
    const res = await request(local.server).get("/yo").set("Cookie", await sessionCookieFor());
    expect(res.body).toEqual({ email: TEST_EMAIL, name: "Usuaria de Prueba" });
  });

  it("una cookie firmada con otro secreto responde 401", async () => {
    const cookie = await sessionCookieFor(undefined, { ...TEST_CONFIG, sessionSecret: "otro-secreto-sintetico-de-prueba-xx" });
    expect((await request(local.server).get("/yo").set("Cookie", cookie)).status).toBe(401);
  });

  it("si el mail salió de la lista responde 401 aunque la cookie siga vigente", async () => {
    const cookie = await sessionCookieFor({ email: "ex@test.dev", name: "Ex" });
    expect((await request(local.server).get("/yo").set("Cookie", cookie)).status).toBe(401);
  });
});

describe("checkOrigin", () => {
  it("rechaza un POST con Origin ajeno", async () => {
    const res = await request(local.server).post("/abierta").set("Origin", "https://otro.example");
    expect(res.status).toBe(403);
    expect(res.body).toEqual({ error: FOREIGN_ORIGIN });
  });

  it("acepta un POST desde PUBLIC_URL o sin Origin", async () => {
    expect((await request(local.server).post("/abierta").set("Origin", TEST_CONFIG.publicUrl)).status).toBe(200);
    expect((await request(local.server).post("/abierta")).status).toBe(200);
  });

  it("no mira el Origin de un GET", async () => {
    expect((await request(local.server).get("/abierta").set("Origin", "https://otro.example")).status).toBe(200);
  });
});
