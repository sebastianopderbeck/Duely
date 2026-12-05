export interface AppConfig {
  mongoUrl: string;
  googleClientId: string;
  googleClientSecret: string;
  sessionSecret: string;
  allowedEmails: ReadonlySet<string>;
  publicUrl: string;
}

export const MIN_SESSION_SECRET_LENGTH = 32;

const REQUIRED_VARS = ["MONGODB_URI", "GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET", "SESSION_SECRET", "ALLOWED_EMAILS", "PUBLIC_URL"] as const;

export const normalizeEmail = (email: string): string => email.trim().toLowerCase();

const parseEmails = (raw: string | undefined): string[] =>
  (raw ?? "").split(",").map(normalizeEmail).filter((email) => email !== "");

const valueOf = (env: NodeJS.ProcessEnv, name: string): string =>
  name === "ALLOWED_EMAILS" ? parseEmails(env[name]).join(",") : env[name]?.trim() ?? "";

const originOf = (raw: string): string => {
  try {
    return new URL(raw).origin;
  } catch {
    throw new Error(`PUBLIC_URL inválida: ${raw}`);
  }
};

export function readConfig(env: NodeJS.ProcessEnv): AppConfig {
  const missing = REQUIRED_VARS.filter((name) => valueOf(env, name) === "");
  if (missing.length > 0) throw new Error(`Falta configurar: ${missing.join(", ")}`);
  const sessionSecret = valueOf(env, "SESSION_SECRET");
  if (sessionSecret.length < MIN_SESSION_SECRET_LENGTH) {
    throw new Error(`SESSION_SECRET tiene que tener al menos ${MIN_SESSION_SECRET_LENGTH} caracteres`);
  }
  return {
    mongoUrl: valueOf(env, "MONGODB_URI"),
    googleClientId: valueOf(env, "GOOGLE_CLIENT_ID"),
    googleClientSecret: valueOf(env, "GOOGLE_CLIENT_SECRET"),
    sessionSecret,
    allowedEmails: new Set(parseEmails(env.ALLOWED_EMAILS)),
    publicUrl: originOf(valueOf(env, "PUBLIC_URL")),
  };
}

export const isSecureOrigin = ({ publicUrl }: AppConfig): boolean => publicUrl.startsWith("https:");

export const callbackUrl = ({ publicUrl }: AppConfig): string => `${publicUrl}/api/auth/google/callback`;
