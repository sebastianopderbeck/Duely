import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

interface VercelConfig {
  outputDirectory: string;
  regions: string[];
  functions: Record<string, { maxDuration: number }>;
  rewrites: { source: string; destination: string }[];
  headers: { source: string; headers: { key: string; value: string }[] }[];
  crons?: unknown[];
}

const repoPath = (relative: string) => fileURLToPath(new URL(`../../../${relative}`, import.meta.url));
const configPath = repoPath("vercel.json");
const ignorePath = repoPath(".vercelignore");
const ignored = (existsSync(ignorePath) ? readFileSync(ignorePath, "utf8") : "").split("\n").map((line) => line.trim());
const config = (existsSync(configPath) ? JSON.parse(readFileSync(configPath, "utf8")) : {}) as VercelConfig;

const spaRewrite = (config.rewrites ?? []).find(({ destination }) => destination === "/index.html");
const spaPattern = new RegExp(`^${spaRewrite?.source ?? "$^"}$`);
const apiRewrite = (config.rewrites ?? []).find(({ destination }) => destination === "/api");
const apiPattern = new RegExp(`^${apiRewrite?.source ?? "$^"}$`);

describe("vercel.json", () => {
  it("sirve el build de Vite como estático", () => {
    expect(config.outputDirectory).toBe("client/dist");
  });

  it("la función de la API existe y tiene 30 s", () => {
    expect(config.functions?.["api/index.ts"]).toEqual({ maxDuration: 30 });
    expect(existsSync(repoPath("api/index.ts"))).toBe(true);
  });

  it("todas las rutas de /api, de cualquier profundidad, van a la función", () => {
    for (const path of ["/api/health", "/api/auth/me", "/api/auth/google/callback", "/api/vencimientos/abc/2026-12"]) {
      expect(apiPattern.test(path)).toBe(true);
    }
    expect(apiPattern.test("/planilla")).toBe(false);
  });

  it("el rewrite del SPA no tapa /api", () => {
    expect(spaPattern.test("/planilla")).toBe(true);
    expect(spaPattern.test("/")).toBe(true);
    expect(spaPattern.test("/api/health")).toBe(false);
  });

  it("corre en una sola región, la de São Paulo", () => {
    expect(config.regions).toEqual(["gru1"]);
  });

  it("no tiene tareas programadas", () => {
    expect(config.crons).toBeUndefined();
  });

  it("manda los headers de seguridad en todas las rutas", () => {
    const all = (config.headers ?? []).find(({ source }) => source === "/(.*)")?.headers ?? [];
    expect(all).toEqual(expect.arrayContaining([
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "same-origin" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
    ]));
  });

  it("un deploy desde la CLI no sube secretos", () => {
    expect(ignored).toEqual(expect.arrayContaining([".env", ".superpowers"]));
  });
});
