import type { AppConfig } from "../config.js";

export const TEST_EMAIL = "usuaria@test.dev";

export const TEST_CONFIG: AppConfig = {
  mongoUrl: "mongodb://sintetico/vencimientos",
  googleClientId: "client-id-sintetico",
  googleClientSecret: "client-secret-sintetico",
  sessionSecret: "secreto-de-sesion-sintetico-de-prueba",
  allowedEmails: new Set([TEST_EMAIL]),
  publicUrl: "http://localhost:5174",
};
