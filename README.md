# Vencimientos

App para anotar los gastos recurrentes (servicios, seguros, suscripciones, cuotas), ver qué vence y cuánto falta
pagar en el mes, y pintar lo pagado. Diseño: `docs/superpowers/specs/2026-12-05-vencimientos-design.md`.

## Requisitos

- [Bun](https://bun.sh) 1.3 o más nuevo y Node 22.
- Docker, para la base local.

## Desarrollo local

1. `bun install`
2. `docker compose up -d` levanta Mongo en `localhost:27019`.
3. `cp .env.example .env` y completar:
   - `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`: un cliente OAuth de Google (ver «Google Cloud»).
   - `SESSION_SECRET`: al menos 32 caracteres al azar (`openssl rand -base64 48`).
   - `ALLOWED_EMAILS`: los mails que pueden entrar, separados por coma.
4. `bun run dev` levanta la API en `http://localhost:4200` y la app en `http://localhost:5174`.

Tests: `bun run test`. Tipos: `bun run typecheck`.

## Publicación (una sola vez)

### GitHub

Crear el repo y subir el código.

### Google Cloud

1. Proyecto nuevo, solo para este login.
2. Pantalla de consentimiento: externa, publicada, scopes `openid`, `email` y `profile`.
3. Credenciales → cliente OAuth de tipo «Aplicación web» con estas URIs de redireccionamiento:
   - `http://localhost:5174/api/auth/google/callback`
   - `https://<proyecto>.vercel.app/api/auth/google/callback`

### MongoDB Atlas

1. Proyecto propio (separado del de Ledgerly) y un cluster gratuito M0 en AWS São Paulo (`sa-east-1`).
2. Un usuario de base con permiso de lectura y escritura.
3. Acceso de red: `0.0.0.0/0`, porque Vercel no tiene IPs fijas.
4. Copiar la connection string y agregarle el nombre de la base: `.../vencimientos?retryWrites=true&w=majority`.

### Vercel

1. Importar el repo de GitHub. Vercel toma `vercel.json`: build de `client/dist` y la API en `api/index.ts`, en `gru1`.
2. Variables de entorno de producción:
   - `MONGODB_URI`: la de Atlas.
   - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
   - `SESSION_SECRET`: uno nuevo, distinto del local.
   - `ALLOWED_EMAILS`: el mail de quien la usa.
   - `PUBLIC_URL`: `https://<proyecto>.vercel.app`.
3. Deploy. Verificar que `https://<proyecto>.vercel.app/api/health` responda `{"status":"ok"}` y que el login entre.
