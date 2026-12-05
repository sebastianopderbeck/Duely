import { describe, expect, it } from "vitest";
import request from "supertest";
import { TEST_CONFIG } from "../testing/config.js";
import { withAuthedApi } from "../testing/auth.js";
import { createApp } from "./app.js";

const session = withAuthedApi(createApp(TEST_CONFIG));

describe("app", () => {
  it("responde el health check sin sesión", async () => {
    const res = await request(session.server).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: "ok" });
  });

  it("sin sesión, el resto de la API responde 401", async () => {
    const res = await request(session.server).get("/api/gastos");
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: "Sesión vencida o inexistente" });
  });

  it("con sesión, una ruta que no existe responde 404 en JSON", async () => {
    const res = await session.api.get("/api/nada");
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "No encontrado" });
  });
});
