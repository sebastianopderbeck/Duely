import { describe, expect, it } from "vitest";
import { callbackUrl, isSecureOrigin, readConfig } from "./config.js";

const ENV = {
  MONGODB_URI: "mongodb://localhost:27019/vencimientos",
  GOOGLE_CLIENT_ID: "client-id-sintetico",
  GOOGLE_CLIENT_SECRET: "client-secret-sintetico",
  SESSION_SECRET: "a".repeat(32),
  ALLOWED_EMAILS: "usuaria@test.dev",
  PUBLIC_URL: "http://localhost:5174/",
};

describe("readConfig", () => {
  it("lee todas las variables", () => {
    expect(readConfig(ENV)).toEqual({
      mongoUrl: ENV.MONGODB_URI,
      googleClientId: ENV.GOOGLE_CLIENT_ID,
      googleClientSecret: ENV.GOOGLE_CLIENT_SECRET,
      sessionSecret: ENV.SESSION_SECRET,
      allowedEmails: new Set(["usuaria@test.dev"]),
      publicUrl: "http://localhost:5174",
    });
  });

  it("nombra todas las variables que faltan", () => {
    expect(() => readConfig({ ...ENV, MONGODB_URI: "", GOOGLE_CLIENT_ID: " " })).toThrow("Falta configurar: MONGODB_URI, GOOGLE_CLIENT_ID");
  });

  it("exige al menos un mail permitido", () => {
    expect(() => readConfig({ ...ENV, ALLOWED_EMAILS: " , " })).toThrow("Falta configurar: ALLOWED_EMAILS");
  });

  it("rechaza un secreto de sesión corto", () => {
    expect(() => readConfig({ ...ENV, SESSION_SECRET: "a".repeat(31) })).toThrow("SESSION_SECRET tiene que tener al menos 32 caracteres");
  });

  it("normaliza los mails permitidos", () => {
    expect(readConfig({ ...ENV, ALLOWED_EMAILS: " Usuaria@Test.dev ," }).allowedEmails).toEqual(new Set(["usuaria@test.dev"]));
  });

  it("arma la URL de vuelta de Google y sabe si el origen es seguro", () => {
    const config = readConfig({ ...ENV, PUBLIC_URL: "https://vencimientos.vercel.app" });
    expect(callbackUrl(config)).toBe("https://vencimientos.vercel.app/api/auth/google/callback");
    expect(isSecureOrigin(config)).toBe(true);
    expect(isSecureOrigin(readConfig(ENV))).toBe(false);
  });
});
