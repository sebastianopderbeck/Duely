# Vencimientos — plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Una app web para que la usuaria (una persona mayor) anote sus gastos recurrentes mes a mes, vea qué vence y cuánto le falta, y pinte lo pagado; publicada en Vercel con login de Google.

**Architecture:** Monorepo de Bun con `shared` (esquemas `zod` y toda la lógica de negocio pura en `shared/src/domain/`), `server` (Express + Mongoose: CRUD de tipos, medios, gastos y vencimientos anotados, más el login) y `client` (React + MUI: arma las vistas con las funciones de `shared/src/domain/` y solo pinta). En Vercel, el cliente es estático y Express es una sola función (`api/index.ts`), igual que Ledgerly.

**Tech Stack:** Bun, Node 22, TypeScript estricto, React 18, Vite 5, MUI 6, React Query 5, React Router 6, framer-motion, clsx, Express 4, Mongoose 8, zod 3, google-auth-library, jose, cookie-parser, Vitest 2, Testing Library, Supertest, mongodb-memory-server.

**Spec:** `docs/superpowers/specs/2026-12-05-vencimientos-design.md` (boceto: `docs/superpowers/mockups/2026-12-05-pantalla-principal.html`).

**Repo de referencia (solo lectura):** `/Users/sebastianopderbeck/WebstormProjects/sopderbeck/Ledgerly`. Cuando un paso dice «copiar de Ledgerly», es ese repo; se cambia `@ledgerly/shared` por `@vencimientos/shared` y lo que el paso indique.

## Global Constraints

- Repo: `/Users/sebastianopderbeck/WebstormProjects/sopderbeck/vencimientos`. Paquetes `@vencimientos/shared`, `@vencimientos/server`, `@vencimientos/client`. ESM, imports relativos con sufijo `.js`.
- Reglas de `~/.claude/CLAUDE.md`, sin excepción: componentes funcionales con props desestructuradas en la firma y defaults ahí; interfaces para props; prohibido `any`; nada de comentarios en el código; lógica de más de 15 líneas en un hook propio; `key` siempre con id, nunca índice; `isLoading`/error con early return; filtros y lógica antes del `return`; datos y reglas de negocio en un `domain/` de TS puro (sin React), un archivo por concepto con su `.test.ts` al lado; lookups como `Map` o función pura; `clsx` si se usan CSS Modules.
- **Nada de `git commit`** salvo que el usuario lo pida en ese momento. Los pasos «Stage» dejan los cambios en el índice. Si pide commits: atómicos, uno por tarea, sin ninguna mención a Claude.
- Textos en español rioplatense con voseo, exactamente como los fija este plan.
- «Hoy» en `America/Argentina/Buenos_Aires`, en server y cliente.
- Letra base 18 px; botones de 48 px de alto o más, siempre con texto; nada que aparezca solo con hover; contraste AA.
- Sin diálogos de «¿Estás segura?»: toda acción que cambia datos se puede deshacer desde un aviso.
- Animaciones con framer-motion, de 400 ms o menos, sin bloquear; `MotionConfig reducedMotion="user"` en la raíz.
- Variables: `MONGODB_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET` (32 caracteres o más), `ALLOWED_EMAILS` (separados por coma, al menos uno), `PUBLIC_URL`.
- Sesión: 180 días, se renueva en cada `GET /api/auth/me`. Datos únicos: no hay `userId` en los documentos.
- Puertos locales: server 4200, cliente 5174, Mongo de Docker 27019.
- Fixtures y tests sin datos reales de la usuaria: nombres de servicios genéricos (Edenor, Metrogas) y montos inventados.

## Review Focus

1. **Día 31 y febrero:** un gasto con día habitual 31, o cuyo último vencimiento fue el 31, en un mes de 30 días o en febrero (bisiesto o no) tiene que sugerir el último día de ese mes, no desbordar al mes siguiente. Tests en las Tareas 1 y 4.
2. **Medianoche:** a las 23:30 de Argentina ya es el día siguiente en UTC; «hoy», lo vencido y el mes actual tienen que salir de la fecha de Argentina. Test en la Tarea 2.
3. **Montos escritos a la argentina:** «92.000», «92000», «$ 92.000», «1.234,50» y «  92.000 » se leen como 92000, 92000, 92000, 1234.5 y 92000; «abc», «0» y «-5» se rechazan. Test en la Tarea 14.
4. **Cambiar la frecuencia o el `desde` de un gasto con meses ya anotados:** lo anotado en meses que ya no le tocan se sigue mostrando, no se pierde. Test en la Tarea 5.
5. **Falla de red al pintar:** la fila vuelve a como estaba, aparece «No se pudo guardar. Revisá la conexión a internet y probá de nuevo.», y un doble clic en «Ya lo pagué» manda un solo pedido. Test en la Tarea 16.

---

## Estructura de archivos

```
vencimientos/
  package.json  tsconfig.base.json  tsconfig.json  vitest.config.ts  bun.lock
  docker-compose.yml  vercel.json  .vercelignore  .gitignore  .env.example  README.md
  api/index.ts                                   función de Vercel
  shared/src/index.ts                            reexporta dtos y domain
  shared/src/dtos.ts                             esquemas zod y tipos DTO
  shared/src/domain/
    mes.ts            aritmética de meses y fechas ISO
    hoy.ts            fecha de hoy en Argentina
    formato.ts        montos, fechas y nombres de mes para mostrar
    totales.ts        sumas por moneda y su texto
    frecuencia.ts     frecuencias, etiquetas y en qué meses vence un gasto
    listasIniciales.ts tipos y medios con los que arranca
    sugerencias.ts    monto y fecha sugeridos
    horizonte.ts      fin del horizonte
    vencimientos.ts   arma cada vencimiento con su estado
    filtros.ts        filtros por tipo y medio y su aviso
    loQueViene.ts     grupos por urgencia y resumen del mes
    planilla.ts       filas por medio, subtotales y totales por mes
    gastos.ts         activos / dados de baja, agrupados por tipo
  server/src/
    config.ts                       lee y valida variables
    auth/sessionToken.ts googleClient.ts requireUser.ts authRouter.ts
    db/models.ts connection.ts serverlessConnection.ts
    listas/sembrarListas.ts
    http/app.ts errors.ts routes/listas.ts routes/gastos.ts routes/vencimientos.ts
    vercel/handler.ts vercel/vercelConfig.test.ts
    testing/withDb.ts localServer.ts auth.ts
    index.ts                        server local en 4200
  client/
    index.html vite.config.ts vitest.setup.ts
    src/main.tsx App.tsx theme.ts
    src/api/client.ts hooks.ts
    src/auth/useMe.ts queryClient.ts
    src/domain/       montoInput.ts gastoForm.ts vencimientoForm.ts textos.ts
    src/hooks/        useVistas.ts usePagar.ts useGastoForm.ts useVencimientoEditor.ts
    src/components/   layout/ auth/ motion/ undo/ vencimientos/ planilla/ gastos/ ajustes/
    src/pages/        LoQueVienePage.tsx PlanillaPage.tsx MisGastosPage.tsx AjustesPage.tsx LoginPage.tsx
    src/testing/      renderWithProviders.tsx fixtures.ts
```

---

### Task 1: Monorepo y aritmética de meses

**Files:**
- Create: `package.json`, `tsconfig.base.json`, `tsconfig.json`, `vitest.config.ts`, `.gitignore`, `docker-compose.yml`, `shared/package.json`, `shared/tsconfig.json`, `shared/tsconfig.build.json`, `shared/src/index.ts`, `shared/src/domain/mes.ts`
- Test: `shared/src/domain/mes.test.ts`

**Interfaces:**
- Produces: `type Mes = string` («YYYY-MM»), `type IsoDate = string` («YYYY-MM-DD»), `sumarMeses(mes: Mes, n: number): Mes`, `mesesEntre(desde: Mes, hasta: Mes): number`, `mesDe(fecha: IsoDate): Mes`, `diasDelMes(mes: Mes): number`, `fechaEnMes(mes: Mes, dia: number): IsoDate`, `finDeMes(mes: Mes): IsoDate`, `sumarDias(fecha: IsoDate, n: number): IsoDate`, `diaDe(fecha: IsoDate): number`.

- [ ] **Step 1: Armar el repo.** `git init` en el repo (ya existe `docs/`). Copiar de Ledgerly y adaptar: `package.json` raíz (workspaces `shared`, `server`, `client`; `engines.node` 22.x; scripts `test`, `test:watch`, `typecheck`, `dev:server` con `tsx watch --conditions=source --env-file=.env server/src/index.ts`, `dev:client`, `dev`, `build` = build de shared y client; sin los `seed:*`, `gmail:*`, `backup*`, `migrate:*`), `tsconfig.base.json` tal cual, `tsconfig.json` (paths `@vencimientos/shared`), `vitest.config.ts` agregando `exclude: ["**/node_modules/**", ".claude/**"]` y todavía sin `environmentMatchGlobs` ni `setupFiles` (los suma la Tarea 13), `shared/*` (dependencia `zod`). `.gitignore`: `node_modules/`, `dist/`, `.env`, `.env.local`, `.idea/`, `.superpowers/`, `.vercel`, `/.claude/worktrees`. `docker-compose.yml`: `mongo:7`, contenedor `vencimientos-mongo`, puerto `127.0.0.1:27019:27017`, volumen `vencimientos-mongo-data`. `bun install`.

- [ ] **Step 2: Test que falla** (`shared/src/domain/mes.test.ts`)

```ts
expect(sumarMeses("2026-12", 1)).toBe("2027-01");
expect(sumarMeses("2026-01", -1)).toBe("2025-12");
expect(mesesEntre("2026-10", "2027-01")).toBe(3);
expect(mesesEntre("2026-10", "2026-08")).toBe(-2);
expect(mesDe("2026-12-05")).toBe("2026-12");
expect(diasDelMes("2028-02")).toBe(29);
expect(diasDelMes("2027-02")).toBe(28);
expect(fechaEnMes("2026-11", 31)).toBe("2026-11-30");
expect(fechaEnMes("2027-02", 30)).toBe("2027-02-28");
expect(fechaEnMes("2026-12", 5)).toBe("2026-12-05");
expect(finDeMes("2026-12")).toBe("2026-12-31");
expect(sumarDias("2026-12-25", 14)).toBe("2027-01-08");
expect(diaDe("2026-12-09")).toBe(9);
```

- [ ] **Step 3:** `bun run test shared/src/domain/mes.test.ts` → FAIL (módulo inexistente).
- [ ] **Step 4: Implementar `shared/src/domain/mes.ts`** con aritmética de enteros sobre año y mes; `sumarDias` con `Date.UTC`. Exportar todo desde `shared/src/index.ts`.
- [ ] **Step 5:** `bun run test shared/src/domain/mes.test.ts` → PASS. `bun run typecheck` → sin errores.
- [ ] **Step 6: Stage:** `git add -A` (repo nuevo, todo es de esta tarea).

---

### Task 2: Hoy en Argentina, formatos y totales

**Files:**
- Create: `shared/src/domain/hoy.ts`, `shared/src/domain/formato.ts`, `shared/src/domain/totales.ts`
- Test: `hoy.test.ts`, `formato.test.ts`, `totales.test.ts` (al lado)

**Interfaces:**
- Consumes: `Mes`, `IsoDate` (Task 1).
- Produces:
  - `ZONA_ARGENTINA = "America/Argentina/Buenos_Aires"`, `hoyEnArgentina(ahora: Date): IsoDate`.
  - `type Moneda = "ARS" | "USD"` (lo define `formato.ts`), `formatMonto(monto: number, moneda: Moneda): string`, `formatFecha(fecha: IsoDate): string`, `nombreMes(mes: Mes): string`, `nombreMesCapitalizado(mes: Mes): string`.
  - `interface Totales { ARS: number; USD: number }`, `TOTALES_EN_CERO: Totales`, `sumarPorMoneda(items: { moneda: Moneda; monto: number }[]): Totales`, `formatTotales(totales: Totales, aproximado: boolean): string`, `estaEnCero(totales: Totales): boolean`.

- [ ] **Step 1: Tests que fallan**

```ts
expect(hoyEnArgentina(new Date("2026-12-06T02:30:00Z"))).toBe("2026-12-05");
expect(hoyEnArgentina(new Date("2026-12-06T03:30:00Z"))).toBe("2026-12-06");
expect(formatMonto(92000, "ARS")).toBe("$ 92.000");
expect(formatMonto(1234.5, "ARS")).toBe("$ 1.234,50");
expect(formatMonto(12, "USD")).toBe("US$ 12");
expect(formatFecha("2026-12-15")).toBe("15 de dic.");
expect(formatFecha("2026-09-01")).toBe("1 de sep.");
expect(nombreMes("2026-12")).toBe("diciembre");
expect(nombreMesCapitalizado("2026-01")).toBe("Enero");
expect(sumarPorMoneda([{ moneda: "ARS", monto: 10 }, { moneda: "USD", monto: 3 }, { moneda: "ARS", monto: 5 }])).toEqual({ ARS: 15, USD: 3 });
expect(formatTotales({ ARS: 279200, USD: 0 }, false)).toBe("$ 279.200");
expect(formatTotales({ ARS: 279200, USD: 12 }, true)).toBe("≈ $ 279.200 y US$ 12");
expect(formatTotales({ ARS: 0, USD: 12 }, false)).toBe("US$ 12");
expect(formatTotales(TOTALES_EN_CERO, false)).toBe("$ 0");
```

- [ ] **Step 2:** correr los tres archivos → FAIL.
- [ ] **Step 3: Implementar.** `hoyEnArgentina` con `Intl.DateTimeFormat("en-CA", { timeZone: ZONA_ARGENTINA })`. `formatMonto` con `Intl.NumberFormat("es-AR", { minimumFractionDigits: 0, maximumFractionDigits: 2 })`, y dos decimales fijos cuando el monto no es entero; prefijo `"$ "` o `"US$ "`. Abreviaturas de mes fijas en un array (`ene.`, `feb.`, `mar.`, `abr.`, `may.`, `jun.`, `jul.`, `ago.`, `sep.`, `oct.`, `nov.`, `dic.`), no `Intl`, para no depender del ICU.
- [ ] **Step 4:** tests → PASS.
- [ ] **Step 5: Stage:** `git add shared/src/domain/{hoy,formato,totales}*.ts shared/src/index.ts`

---

### Task 3: Frecuencias, listas iniciales y DTOs

**Files:**
- Create: `shared/src/domain/frecuencia.ts`, `shared/src/domain/listasIniciales.ts`, `shared/src/dtos.ts`
- Test: `frecuencia.test.ts`, `shared/src/dtos.test.ts`

**Interfaces:**
- Consumes: `Mes`, `IsoDate`, `mesesEntre`, `sumarMeses`, `Moneda`.
- Produces:
  - `FRECUENCIAS = ["mensual","bimestral","trimestral","semestral","anual"] as const`, `type Frecuencia`, `MESES_POR_FRECUENCIA: Map<Frecuencia, number>` (1, 2, 3, 6, 12), `ETIQUETAS_FRECUENCIA: Map<Frecuencia, string>` («Todos los meses», «Cada 2 meses», «Cada 3 meses», «Cada 6 meses», «Una vez por año»).
  - `interface Calendario { frecuencia: Frecuencia; desde: Mes; hasta: Mes | null }`, `venceEn(calendario: Calendario, mes: Mes): boolean`, `mesesQueVence(calendario: Calendario, desde: Mes, hasta: Mes): Mes[]`.
  - `TIPOS_INICIALES = ["Casa","Seguros","Suscripciones","Cuotas y préstamos","Impuestos","Otros"]`, `MEDIOS_INICIALES = ["Efectivo","Transferencia"]`.
  - En `dtos.ts`: `monedaSchema`, `mesSchema` (`/^\d{4}-(0[1-9]|1[0-2])$/`), `isoDateSchema` (regex más fecha real), `frecuenciaSchema`; `itemListaDtoSchema { id, nombre, orden }` → `ItemListaDTO`; `itemListaInputSchema { nombre }` (trim, 1 a 40) → `ItemListaInput`; `ordenInputSchema { ids: string[] (min 1) }` → `OrdenInput`; `gastoDtoSchema { id, nombre, tipoId, medioId, moneda, frecuencia, diaHabitual: number|null, desde: Mes, hasta: Mes|null }` → `GastoDTO`; `gastoCreateSchema` (nombre trim 1 a 60; tipoId; medioId; `moneda`, `frecuencia`, `diaHabitual` 1 a 31, `desde`, `hasta` opcionales) → `GastoCreateInput`; `gastoUpdateSchema` (todo opcional; `hasta` y `diaHabitual` aceptan `null`) → `GastoUpdateInput`; `vencimientoDtoSchema { gastoId, mes, fecha: IsoDate|null, monto: number|null, pagado, pagadoEn: string|null, noSePaga }` → `VencimientoDTO`; `vencimientoInputSchema { fecha: IsoDate|null, monto: number|null (positivo), pagado: boolean, noSePaga: boolean }` → `VencimientoInput`; `meDtoSchema { email, name }` → `MeDTO`.

- [ ] **Step 1: Tests que fallan**

```ts
const bimestral = { frecuencia: "bimestral", desde: "2026-03", hasta: null } as const;
expect(venceEn(bimestral, "2026-05")).toBe(true);
expect(venceEn(bimestral, "2026-04")).toBe(false);
expect(venceEn(bimestral, "2026-01")).toBe(false);
expect(venceEn({ frecuencia: "mensual", desde: "2026-01", hasta: "2026-06" }, "2026-07")).toBe(false);
expect(mesesQueVence({ frecuencia: "anual", desde: "2025-03", hasta: null }, "2026-01", "2027-12")).toEqual(["2026-03", "2027-03"]);
expect(mesesQueVence({ frecuencia: "trimestral", desde: "2026-11", hasta: null }, "2026-01", "2026-12")).toEqual(["2026-11"]);
expect(gastoCreateSchema.safeParse({ nombre: "  ", tipoId: "t", medioId: "m" }).success).toBe(false);
expect(gastoCreateSchema.safeParse({ nombre: "Edenor", tipoId: "t", medioId: "m", desde: "2026-12", hasta: "2026-11" }).success).toBe(false);
expect(vencimientoInputSchema.safeParse({ fecha: null, monto: null, pagado: true, noSePaga: false }).success).toBe(false);
expect(vencimientoInputSchema.safeParse({ fecha: "2026-12-15", monto: 0, pagado: false, noSePaga: false }).success).toBe(false);
expect(isoDateSchema.safeParse("2026-02-30").success).toBe(false);
```

- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.** `venceEn`: `mesesEntre(desde, mes) >= 0`, divisible por los meses de la frecuencia y `hasta` nulo o `mes <= hasta`. Refinamientos de zod: `hasta >= desde` cuando vienen los dos; `pagado` exige `monto !== null`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add shared/src`

---

### Task 4: Sugerencias y horizonte

**Files:**
- Create: `shared/src/domain/sugerencias.ts`, `shared/src/domain/horizonte.ts`
- Test: `sugerencias.test.ts`, `horizonte.test.ts`

**Interfaces:**
- Consumes: `VencimientoDTO`, `Mes`, `IsoDate`, `fechaEnMes`, `finDeMes`, `diaDe`, `sumarDias`, `mesDe`.
- Produces:
  - `sugerirMonto(anteriores: VencimientoDTO[]): number | null`: recibe los anotados del mismo gasto con `mes` anterior al vencimiento, en cualquier orden.
  - `sugerirFecha(mes: Mes, anteriores: VencimientoDTO[], diaHabitual: number | null): IsoDate`.
  - `DIAS_EXTRA_HORIZONTE = 14`, `finDelHorizonte(hoy: IsoDate): IsoDate`.

- [ ] **Step 1: Tests que fallan** (helper `anotado(mes, monto, extra?)` en el test)

```ts
expect(sugerirMonto([anotado("2026-10", 92000), anotado("2026-11", 92000)])).toBe(92000);
expect(sugerirMonto([anotado("2026-10", 90000), anotado("2026-11", 92000)])).toBeNull();
expect(sugerirMonto([anotado("2026-11", 92000)])).toBeNull();
expect(sugerirMonto([anotado("2026-08", 50), anotado("2026-10", 92000), anotado("2026-11", 92000)])).toBe(92000);
expect(sugerirMonto([anotado("2026-09", 92000), anotado("2026-10", 92000), anotado("2026-11", null, { noSePaga: true })])).toBe(92000);
expect(sugerirMonto([anotado("2026-09", 92000), anotado("2026-10", 92000), anotado("2026-11", null, { fecha: "2026-11-10" })])).toBe(92000);
expect(sugerirFecha("2026-11", [anotado("2026-10", 1, { fecha: "2026-10-31" })], null)).toBe("2026-11-30");
expect(sugerirFecha("2027-02", [], 31)).toBe("2027-02-28");
expect(sugerirFecha("2026-12", [], null)).toBe("2026-12-31");
expect(sugerirFecha("2026-12", [anotado("2026-10", 1, { fecha: "2026-10-08" }), anotado("2026-11", 1, { fecha: "2026-11-12" })], 3)).toBe("2026-12-12");
expect(finDelHorizonte("2026-12-05")).toBe("2026-12-31");
expect(finDelHorizonte("2026-12-25")).toBe("2027-01-08");
```

- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.** `sugerirMonto`: ordenar por `mes` descendente; quedarse con los que tienen `monto !== null && !noSePaga`; si hay dos o más y los dos primeros son iguales, devolver ese monto. `sugerirFecha`: el primero por `mes` descendente con `fecha !== null` da el día; si no hay, `diaHabitual`; si tampoco, `finDeMes(mes)`; el día se ajusta con `fechaEnMes`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add shared/src`

---

### Task 5: Armar vencimientos con su estado

**Files:**
- Create: `shared/src/domain/vencimientos.ts`
- Test: `shared/src/domain/vencimientos.test.ts`

**Interfaces:**
- Consumes: `GastoDTO`, `VencimientoDTO`, `mesesQueVence`, `sugerirMonto`, `sugerirFecha`, `finDelHorizonte`.
- Produces:

```ts
export type Estado = "noSePaga" | "pagado" | "anotado" | "sugerido" | "faltaMonto" | "todaviaNo";
export interface VencimientoVista {
  gasto: GastoDTO;
  mes: Mes;
  fecha: IsoDate;
  fechaSugerida: boolean;
  monto: number | null;
  montoSugerido: boolean;
  pagado: boolean;
  noSePaga: boolean;
  vencido: boolean;
  estado: Estado;
  anotado: VencimientoDTO | null;
}
export interface ArmarVencimientosInput { gastos: GastoDTO[]; anotados: VencimientoDTO[]; desde: Mes; hasta: Mes; hoy: IsoDate }
export const armarVencimientos = (input: ArmarVencimientosInput): VencimientoVista[];
export const claveVencimiento = (gastoId: string, mes: Mes): string;
```

- [ ] **Step 1: Tests que fallan.** Con `hoy = "2026-12-05"` y gastos de fixture (`seguro` mensual desde 2026-10, anotados 10 y 11 en 92000 pagados; `edenor` mensual desde 2026-10 con 11 anotado sin pagar fecha 2026-11-03; `aysa` mensual desde 2026-12 sin anotados, día habitual 11):
  - `seguro` en 2026-12: `estado` `"sugerido"`, `monto` 92000, `montoSugerido` true, `fecha` `"2026-12-15"` (si el 11 tenía fecha 2026-11-15), `fechaSugerida` true.
  - `seguro` en 2027-03 (pidiendo hasta 2027-03): `"sugerido"` 92000: las sugerencias llegan a meses futuros.
  - `edenor` en 2026-11: `estado` `"anotado"`, `vencido` true.
  - `aysa` en 2026-12: `"faltaMonto"`, `fecha` `"2026-12-11"`, `vencido` false; `aysa` en 2027-02: `"todaviaNo"`.
  - Un anotado con `pagado` true → `"pagado"`, `vencido` false aunque la fecha pasó; uno con `noSePaga` → `"noSePaga"`, `vencido` false.
  - **Review Focus 4:** gasto cambiado a bimestral desde 2026-10 con un anotado en 2026-11 → la lista incluye 2026-11 con `estado` `"anotado"`.
  - Un gasto con `hasta: "2026-11"` no genera 2026-12.
  - Resultado ordenado por `fecha` y después por `gasto.nombre` (`localeCompare` con `"es"`).
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.** Indexar anotados por `claveVencimiento`. Por gasto: unión de `mesesQueVence(gasto, desde, hasta)` y los meses de sus anotados dentro del rango. Las sugerencias usan solo anotados con `mes` menor. Precedencia del estado según el orden de `Estado`; un vencimiento sin monto está en `"faltaMonto"` si `fecha <= finDelHorizonte(hoy)` y en `"todaviaNo"` si no. `vencido = fecha < hoy && !pagado && !noSePaga`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add shared/src`

---

### Task 6: Filtros, «Lo que viene», planilla y lista de gastos

**Files:**
- Create: `shared/src/domain/filtros.ts`, `shared/src/domain/loQueViene.ts`, `shared/src/domain/planilla.ts`, `shared/src/domain/gastos.ts`
- Test: los cuatro `.test.ts` al lado

**Interfaces:**
- Consumes: `VencimientoVista`, `GastoDTO`, `ItemListaDTO`, `Totales`, `sumarPorMoneda`, `finDelHorizonte`, `sumarDias`, `mesDe`, `sumarMeses`.
- Produces:

```ts
// filtros.ts
export interface Filtros { tipoId: string | null; medioId: string | null }
export const SIN_FILTROS: Filtros;
export const cumpleFiltros = (gasto: GastoDTO, filtros: Filtros): boolean;
export const hayFiltros = (filtros: Filtros): boolean;
export const describirFiltros = (filtros: Filtros, tipos: ItemListaDTO[], medios: ItemListaDTO[]): string | null;
// loQueViene.ts
export const DIAS_ESTA_SEMANA = 7;
export type Grupo = "yaVencio" | "estaSemana" | "masAdelante";
export const TITULOS_GRUPO: Map<Grupo, string>; // «Ya venció», «Esta semana», «Más adelante»
export interface GrupoLoQueViene { grupo: Grupo; items: VencimientoVista[] }
export const agruparLoQueViene = (vistas: VencimientoVista[], hoy: IsoDate): GrupoLoQueViene[];
export interface ResumenDelMes { mes: Mes; quedan: Totales; quedanIncluyeSugerido: boolean; faltanMontos: number; vencidoAnterior: Totales; pagados: VencimientoVista[]; totalPagado: Totales }
export const resumirMes = (vistas: VencimientoVista[], hoy: IsoDate): ResumenDelMes;
export const rangoLoQueViene = (gastos: GastoDTO[], hoy: IsoDate): { desde: Mes; hasta: Mes };
// planilla.ts
export interface CeldaPlanilla { mes: Mes; vista: VencimientoVista | null }
export interface FilaPlanilla { gasto: GastoDTO; celdas: CeldaPlanilla[] }
export interface TotalMes { mes: Mes; total: Totales; incluyeSugerido: boolean; vacio: boolean }
export interface GrupoPlanilla { medio: ItemListaDTO; filas: FilaPlanilla[]; subtotales: TotalMes[] }
export interface Planilla { meses: Mes[]; grupos: GrupoPlanilla[]; totales: TotalMes[] }
export const mesesDelAnio = (anio: number): Mes[];
export const armarPlanilla = (input: { anio: number; gastos: GastoDTO[]; medios: ItemListaDTO[]; vistas: VencimientoVista[] }): Planilla;
// gastos.ts
export const estaDeBaja = (gasto: GastoDTO, mesActual: Mes): boolean;
export interface GrupoDeGastos { tipo: ItemListaDTO; gastos: GastoDTO[] }
export const separarGastos = (gastos: GastoDTO[], tipos: ItemListaDTO[], mesActual: Mes): { activos: GrupoDeGastos[]; deBaja: GastoDTO[] };
```

- [ ] **Step 1: Tests que fallan** (fixtures sintéticas compartidas en `shared/src/domain/fixtures.test-helpers.ts`, excluido del build en `tsconfig.build.json`):
  - `agruparLoQueViene` con `hoy = "2026-12-05"`: un anotado sin pagar del 2026-11-03 va a «yaVencio»; uno del 2026-12-05 y otro del 2026-12-12 a «estaSemana»; uno del 2026-12-13 y uno sugerido del 2026-12-20 a «masAdelante»; los pagados, los `noSePaga` y los `todaviaNo` no aparecen; los grupos vacíos no se devuelven. Con `hoy = "2026-12-28"`, un vencimiento del 2027-01-08 aparece y uno del 2027-01-09 no.
  - `resumirMes` con `hoy = "2026-12-05"`: `quedan` suma solo los de diciembre no pagados con monto (anotado o sugerido) por moneda; `quedanIncluyeSugerido` true si alguno es sugerido; `faltanMontos` cuenta los de diciembre en `"faltaMonto"`; `vencidoAnterior` suma los vencidos de meses anteriores con monto; `pagados` son los de diciembre pagados y `totalPagado` su suma. Pagar el Edenor de noviembre baja `vencidoAnterior` y no cambia `pagados`.
  - `rangoLoQueViene`: `desde` es el `desde` más viejo de los gastos (o el mes de hoy si no hay gastos); `hasta` es `mesDe(finDelHorizonte(hoy))`.
  - `describirFiltros`: `{ tipoId: seguros }` → «Mostrando solo Seguros»; `{ medioId: visa }` → «Mostrando solo lo que se paga con Visa 1234»; los dos → «Mostrando solo Seguros que se pagan con Visa 1234»; sin filtros → `null`.
  - `armarPlanilla` para 2026: grupos en el `orden` de los medios, sin grupos vacíos; filas por nombre; una fila por gasto con al menos un vencimiento en el año; `celdas` de 12 meses con `vista: null` donde no vence; subtotales y `totales` suman pagados, anotados y sugeridos (no `noSePaga`, no sin monto), con `incluyeSugerido` cuando suma alguno sugerido y `vacio` cuando no suma nada.
  - `separarGastos` con `mesActual = "2026-12"`: `hasta: "2026-12"` → de baja; `hasta: "2027-03"` → activo; activos agrupados por tipo en el `orden` de los tipos, cada grupo por nombre.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar** los cuatro módulos. Orden dentro de cada grupo de «Lo que viene»: `fecha` y después `gasto.nombre`.
- [ ] **Step 4:** `bun run test shared` → PASS. `bun run typecheck` → sin errores.
- [ ] **Step 5: Stage:** `git add shared`

---

### Task 7: Server: config, base de datos y app vacía

**Files:**
- Create: `server/package.json`, `server/tsconfig.json`, `server/src/config.ts`, `server/src/testing/config.ts`, `server/src/db/models.ts`, `server/src/db/connection.ts`, `server/src/db/serverlessConnection.ts`, `server/src/http/errors.ts`, `server/src/http/app.ts`, `server/src/testing/withDb.ts`, `server/src/testing/localServer.ts`, `.env.example`
- Test: `server/src/config.test.ts`, `server/src/db/models.test.ts`, `server/src/db/serverlessConnection.test.ts`, `server/src/http/app.test.ts`

**Interfaces:**
- Produces:
  - `interface AppConfig { mongoUrl: string; googleClientId: string; googleClientSecret: string; sessionSecret: string; allowedEmails: ReadonlySet<string>; publicUrl: string }`, `readConfig(env: NodeJS.ProcessEnv): AppConfig`, `normalizeEmail(email: string): string`, `MIN_SESSION_SECRET_LENGTH = 32`, `isSecureOrigin(config): boolean`, `callbackUrl(config): string`.
  - Modelos: `TipoModel` y `MedioModel` (colecciones `tipos` y `medios`; `nombre`, `orden: number`), `GastoModel` (`gastos`; campos de `GastoDTO` más `borradoEn: Date | null`), `VencimientoModel` (`vencimientos`; `gastoId: ObjectId` ref `Gasto`, `mes`, `fecha`, `monto`, `pagado`, `pagadoEn: Date | null`, `noSePaga`; índice único `{ gastoId: 1, mes: 1 }`). Todos con `timestamps: true`.
  - Mappers en `models.ts`: `toItemListaDTO`, `toGastoDTO`, `toVencimientoDTO`.
  - `HttpError`, `asyncHandler`, `errorMiddleware` (copiar de Ledgerly sin `UnscopedQueryError`).
  - `createApp(config: AppConfig, deps?: AppDeps): Express`, `interface AppDeps { now?: () => Date }` (la Tarea 8 le suma `google?: GoogleAuthClient`). En esta tarea monta `express.json()`, `cookieParser()`, `GET /api/health` → `{ status: "ok" }`, el 404 de `/api` y `errorMiddleware`.
  - Testing: `withDb()`, `withLocalServer(app)` (copiar de Ledgerly) y `TEST_CONFIG: AppConfig` en `server/src/testing/config.ts` (mail permitido `usuaria@test.dev`, `publicUrl` `http://localhost:5174`, secreto sintético de 32 caracteres o más).

- [ ] **Step 1: Tests que fallan:** `readConfig` sin `MONGODB_URI` tira «Falta configurar: MONGODB_URI» (nombra todas las que faltan, separadas por coma); `SESSION_SECRET` de 31 caracteres tira; `ALLOWED_EMAILS=" Usuaria@Test.dev ,"` queda en `{"usuaria@test.dev"}`; `ALLOWED_EMAILS` vacío tira «Falta configurar: ALLOWED_EMAILS»; `PUBLIC_URL` se reduce al origin. `VencimientoModel` rechaza dos documentos con el mismo `{ gastoId, mes }`. `createConnector` conecta una sola vez y reintenta si falla (copiar el test de Ledgerly). `GET /api/health` → 200 `{ status: "ok" }`; `GET /api/nada` → 404 `{ error: "No encontrado" }`.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.** Copiar de Ledgerly `serverlessConnection.ts`, `connection.ts`, `withDb.ts`, `localServer.ts` y `errors.ts`; `config.ts` a partir de `server/src/auth/authConfig.ts` sin `ownerEmail` y con `mongoUrl`. `.env.example` con las seis variables y `MONGODB_URI=mongodb://localhost:27019/vencimientos`, `PUBLIC_URL=http://localhost:5174`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add server .env.example package.json bun.lock`

---

### Task 8: Login con Google, sesión de 180 días y listas iniciales

**Files:**
- Create: `server/src/auth/sessionToken.ts`, `server/src/auth/googleClient.ts`, `server/src/auth/requireUser.ts`, `server/src/auth/authRouter.ts`, `server/src/listas/sembrarListas.ts`, `server/src/testing/auth.ts`
- Modify: `server/src/http/app.ts` (`AppDeps` suma `google?: GoogleAuthClient`, por defecto `createGoogleAuthClient(config)`)
- Test: `sessionToken.test.ts`, `requireUser.test.ts`, `authRouter.test.ts`, `sembrarListas.test.ts`

**Interfaces:**
- Consumes: `AppConfig`, `TIPOS_INICIALES`, `MEDIOS_INICIALES`, `MeDTO`, modelos.
- Produces:
  - `SESSION_COOKIE = "venc_session"`, `OAUTH_COOKIE = "venc_oauth"`, `OAUTH_COOKIE_PATH = "/api/auth"`, `SESSION_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000`, `OAUTH_MAX_AGE_MS = 10 * 60 * 1000`, `interface SessionUser { email: string; name: string }`, `signSession(user: SessionUser, secret: string, now?: Date): Promise<string>`, `verifySession(token: unknown, secret: string, now?: Date): Promise<SessionUser | null>`, `signOAuthState`, `verifyOAuthState` (como Ledgerly).
  - `GoogleAuthClient`, `createGoogleAuthClient(config)`: copia de Ledgerly.
  - `requireUser(config): RequestHandler` (deja `req.user: SessionUser`; 401 `{ error: "Sesión vencida o inexistente" }` si el token no verifica o el mail ya no está en `allowedEmails`), `currentUser(req): SessionUser`, `checkOrigin(config)` (copia).
  - `createAuthRouter({ config, google })`: `GET /google`, `GET /google/callback`, `POST /logout`, `GET /me`. Redirects `LOGIN_NOT_ALLOWED_REDIRECT = "/?error=no-autorizado"`, `LOGIN_FAILED_REDIRECT = "/?error=login-fallido"`.
  - `sembrarListasIniciales(): Promise<void>`.
  - Testing: `sessionCookieFor(user?: SessionUser): Promise<string>` (por defecto `usuaria@test.dev`, firmado con `TEST_CONFIG`), `withAuthedApi(app): { api }` (como Ledgerly, sin crear usuarios).

- [ ] **Step 1: Tests que fallan.** Partir de los tests de Ledgerly `server/src/auth/*.test.ts` y cambiar:
  - la sesión guarda `{ sub: email, name }` y vence a los 180 días (un token emitido hace 179 días verifica, uno de hace 181 no);
  - `GET /api/auth/me` con sesión válida → 200 `{ email, name }` y un `Set-Cookie` de `venc_session` con `Max-Age=15552000` (la sesión se renueva);
  - un mail sacado de `allowedEmails` con cookie vigente → 401;
  - el callback con mail permitido llama a `sembrarListasIniciales` y redirige a `/`; con mail no permitido redirige a `/?error=no-autorizado` sin sembrar;
  - `sembrarListasIniciales` con la base vacía crea los 6 tipos y 2 medios con `orden` 0..n; corrida dos veces no duplica; si ya hay algún gasto, tipo o medio, no hace nada;
  - `checkOrigin`: `POST` con `Origin` ajeno → 403 «Origen no permitido».
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar** copiando de Ledgerly `sessionToken.ts`, `googleClient.ts`, `requireUser.ts` y `authRouter.ts`, sin `UserModel`, sin owner y sin `seedCategoryRules`. En `app.ts`: `app.use("/api", checkOrigin(config))`, `app.use("/api/auth", createAuthRouter(...))` y después `app.use("/api", requireUser(config))`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add server`

---

### Task 9: API de tipos y medios

**Files:**
- Create: `server/src/http/routes/listas.ts`
- Modify: `server/src/http/app.ts`
- Test: `server/src/http/routes/listas.test.ts`

**Interfaces:**
- Consumes: `TipoModel`, `MedioModel`, `GastoModel`, `itemListaInputSchema`, `ordenInputSchema`, `toItemListaDTO`.
- Produces: `createListaRouter({ model, campoEnGasto, enUso }): Router` con `campoEnGasto: "tipoId" | "medioId"`, montado en `/api/tipos` y `/api/medios`:
  - `GET /` → `ItemListaDTO[]` ordenados por `orden`;
  - `POST /` `{ nombre }` → 201, al final (`orden` = máximo + 1);
  - `PATCH /:id` `{ nombre }` → 200;
  - `PUT /orden` `{ ids }` → 200 con la lista en el orden nuevo (400 «La lista no coincide» si `ids` no son exactamente los existentes);
  - `DELETE /:id` → 204; 409 con `enUso` («No se puede quitar: lo usa algún gasto.») si algún gasto no borrado lo usa; 404 «No encontrado» si no existe.

- [ ] **Step 1: Tests que fallan** con `withDb()` y `withAuthedApi`, uno por cada punto de arriba, más: sin sesión → 401; nombre vacío → 400 «Escribí un nombre».
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar** un router compartido para las dos listas.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add server`

---

### Task 10: API de gastos

**Files:**
- Create: `server/src/http/routes/gastos.ts`
- Modify: `server/src/http/app.ts`
- Test: `server/src/http/routes/gastos.test.ts`

**Interfaces:**
- Consumes: `GastoModel`, `TipoModel`, `MedioModel`, `gastoCreateSchema`, `gastoUpdateSchema`, `toGastoDTO`, `hoyEnArgentina`, `mesDe`, `AppDeps.now`.
- Produces, en `/api/gastos`:
  - `GET /` → `GastoDTO[]` no borrados;
  - `POST /` → 201 con defaults `moneda: "ARS"`, `frecuencia: "mensual"`, `diaHabitual: null`, `desde: mesDe(hoyEnArgentina(now()))`, `hasta: null`; 400 «Elegí un tipo» o «Elegí cómo se paga» si el id no existe;
  - `PATCH /:id` → 200 (dar de baja es `{ hasta: <mes> }`; reactivar es `{ hasta: null }`); 400 si queda `hasta < desde`;
  - `DELETE /:id` → 204, guarda `borradoEn` (sus vencimientos quedan);
  - `POST /:id/restaurar` → 200 con el gasto, `borradoEn: null`.

- [ ] **Step 1: Tests que fallan** para cada punto, con `now` fijo en `new Date("2026-12-05T15:00:00Z")` para el default de `desde` (`"2026-12"`), y un 404 «No encontrado» para un id inexistente o mal formado.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add server`

---

### Task 11: API de vencimientos

**Files:**
- Create: `server/src/http/routes/vencimientos.ts`
- Modify: `server/src/http/app.ts`
- Test: `server/src/http/routes/vencimientos.test.ts`

**Interfaces:**
- Consumes: `VencimientoModel`, `GastoModel`, `vencimientoInputSchema`, `mesSchema`, `venceEn`, `toVencimientoDTO`, `AppDeps.now`.
- Produces, en `/api/vencimientos`:
  - `GET /` → `VencimientoDTO[]` de los gastos no borrados;
  - `PUT /:gastoId/:mes` con `VencimientoInput` → 200 `VencimientoDTO` (upsert). `pagadoEn` toma `now()` cuando `pagado` pasa de false a true, queda igual si sigue en true y vuelve a `null` si pasa a false. Si el cuerpo está vacío (`fecha` y `monto` null, `pagado` y `noSePaga` false), borra el documento y responde 204. 400 «Ese mes no le toca a este gasto» si no existe documento y `!venceEn(gasto, mes)`. 404 si el gasto no existe o está borrado.

- [ ] **Step 1: Tests que fallan** para cada caso, más: pintar dos veces seguidas no cambia `pagadoEn`; un anotado existente en un mes que dejó de tocar (por cambio de frecuencia) se puede seguir editando.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar** con `findOneAndUpdate(..., { upsert: true, new: true })`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add server`

---

### Task 12: Vercel y server local

**Files:**
- Create: `server/src/vercel/handler.ts`, `api/index.ts`, `vercel.json`, `.vercelignore`, `server/src/index.ts`, `README.md`
- Test: `server/src/vercel/handler.test.ts`, `server/src/vercel/vercelConfig.test.ts`

**Interfaces:**
- Consumes: `readConfig`, `createApp`, `createConnector`.
- Produces: `buildApp(env): Express`, `createHandler({ env, connect, build })` (copia de Ledgerly, leyendo `MONGODB_URI` con el error «Falta MONGODB_URI»).

- [ ] **Step 1: Tests que fallan.** `handler.test.ts` copiado de Ledgerly con `MONGODB_URI`. `vercelConfig.test.ts` copiado de Ledgerly sin los tests de crons: `outputDirectory` `client/dist`, función `api/index.ts` con `maxDuration` 30, rewrites de `/api/(.*)` a `/api` y del SPA a `/index.html`, una sola región, los tres headers de seguridad, sin `crons`, y `.vercelignore` con `.env` y `.superpowers`.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.** `vercel.json` como el de Ledgerly, sin `crons`, `regions: ["gru1"]`. `server/src/index.ts`: `readConfig`, `connectMongo`, `createApp`, escucha en `PORT` o 4200 y loguea «Vencimientos API en http://localhost:4200». `README.md` en español con: requisitos; `docker compose up -d`; `.env` desde `.env.example`; `bun run dev`; y los pasos manuales de la sección «Lo que hace el autor a mano» del spec (GitHub, Google Cloud con redirect URIs `http://localhost:5174/api/auth/google/callback` y `https://<proyecto>.vercel.app/api/auth/google/callback`, Atlas M0 en São Paulo, Vercel con las seis variables).
- [ ] **Step 4:** `bun run test server` → PASS.
- [ ] **Step 5: Stage:** `git add api server vercel.json .vercelignore README.md`

---

### Task 13: Cliente: base, tema amable, login y navegación

**Files:**
- Create: `client/package.json`, `client/tsconfig.json`, `client/index.html`, `client/vite.config.ts`, `client/vitest.setup.ts`, `client/src/main.tsx`, `client/src/App.tsx`, `client/src/theme.ts`, `client/src/api/client.ts`, `client/src/auth/useMe.ts`, `client/src/auth/queryClient.ts`, `client/src/components/auth/AuthGate.tsx`, `client/src/pages/LoginPage.tsx`, `client/src/components/layout/Layout.tsx`, `client/src/components/layout/tabs.ts`, `client/src/components/motion/PageTransition.tsx`, `client/src/components/motion/CountUp.tsx`, `client/src/components/motion/variants.ts`, `client/src/testing/renderWithProviders.tsx`, stubs de las cuatro páginas
- Modify: `vitest.config.ts` (suma `environmentMatchGlobs: [["client/**", "jsdom"]]` y `setupFiles: ["./client/vitest.setup.ts"]`)
- Test: `client/src/theme.test.ts`, `client/src/components/layout/tabs.test.ts`, `client/src/components/auth/AuthGate.test.tsx`, `client/src/pages/LoginPage.test.tsx`

**Interfaces:**
- Consumes: `MeDTO`, `meDtoSchema`.
- Produces:
  - `theme` (claro, sin modo oscuro): `typography.fontSize = 18`, `htmlFontSize = 16`; `MuiButton` con `minHeight: 48` y `textTransform: "none"`; primario `#2f5d50`, fondo `#fbf8f3`, papel `#ffffff`, texto `#2b2622`, secundario de texto `#6f655c`, error `#b3261e`, aviso `#8a6a1c` sobre `#fffaf0`, pagado `#e3f2e9`. Exportar `COLORES` (`Map` de estado visual → colores) para las filas y celdas.
  - `TABS: { path: string; label: string }[]` = `/` «Lo que viene», `/planilla` «Planilla», `/gastos` «Mis gastos»; `AJUSTES_PATH = "/ajustes"`.
  - `apiFetch`, `ApiError`, `UnauthorizedError` (copia de Ledgerly); `useMe`, `useLogout`, `ME_QUERY_KEY`, `GOOGLE_LOGIN_URL`, `createAppQueryClient` (copias).
  - `renderWithProviders(ui, { route?, client? })`.

- [ ] **Step 1: Tests que fallan:** el tema tiene `fontSize` 18 y el botón `minHeight` 48; un test de contraste: `getContrastRatio(texto, fondo) >= 4.5` para texto, texto secundario, error y aviso sobre sus fondos, y blanco sobre el primario; `TABS` en ese orden. `AuthGate` muestra `LoginPage` si `/api/auth/me` da 401. `LoginPage` con `?error=no-autorizado` muestra «Ese mail no tiene permiso para entrar.» y con `?error=login-fallido` «No se pudo entrar con Google. Probá de nuevo.»; el botón «Entrar con Google» apunta a `/api/auth/google`. `vitest.setup.ts` hace `afterEach(cleanup)`.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.** Vite en el puerto 5174 con proxy de `/api` a `http://localhost:4200`; `index.html` con `lang="es"` y título «Vencimientos». `App`: `ThemeProvider`, `CssBaseline`, `MotionConfig reducedMotion="user"`, `QueryClientProvider`, `BrowserRouter`, `AuthGate`, `Layout` y rutas con `AnimatePresence`, como Ledgerly. `Layout`: arriba, pestañas grandes con `TABS` (la activa por `location.pathname`) y a la derecha un botón «Ajustes»; contenido con ancho máximo de 1200 px. Copiar `PageTransition`, `CountUp` y `variants` de Ledgerly.
- [ ] **Step 4:** `bun run test client` → PASS; `bun run dev` abre `http://localhost:5174` con la pantalla de login.
- [ ] **Step 5: Stage:** `git add client package.json bun.lock`

---

### Task 14: Cliente: adaptadores de formularios y textos

**Files:**
- Create: `client/src/domain/montoInput.ts`, `client/src/domain/gastoForm.ts`, `client/src/domain/vencimientoForm.ts`, `client/src/domain/textos.ts`
- Test: los cuatro `.test.ts` al lado

**Interfaces:**
- Consumes: `GastoDTO`, `GastoCreateInput`, `VencimientoVista`, `VencimientoInput`, `ResumenDelMes`, `formatTotales`, `formatMonto`, `nombreMes`, `Mes`.
- Produces:
  - `parseMonto(texto: string): number | null`, `montoATexto(monto: number | null): string` (92000 → «92.000»).
  - `interface GastoFormValues { nombre: string; tipoId: string; medioId: string; moneda: Moneda; frecuencia: Frecuencia; diaHabitual: string; desde: Mes; termina: boolean; hasta: Mes }`, `valoresIniciales(gasto: GastoDTO | null, mesActual: Mes, tipos: ItemListaDTO[], medios: ItemListaDTO[]): GastoFormValues`, `validarGasto(valores): Map<keyof GastoFormValues, string>`, `aGastoInput(valores): GastoCreateInput`.
  - `interface VencimientoFormValues { fecha: IsoDate; monto: string }`, `valoresDelVencimiento(vista: VencimientoVista): VencimientoFormValues`, `validarVencimiento(valores): Map<keyof VencimientoFormValues, string>`, `aVencimientoInput(valores, vista, cambios: { pagado: boolean; noSePaga: boolean }): VencimientoInput`, `inputDeAnotado(anotado: VencimientoDTO | null): VencimientoInput` (para deshacer; `null` da el cuerpo vacío), `inputPagado(vista: VencimientoVista): VencimientoInput`.
  - Textos: `textoQuedan(resumen: ResumenDelMes): string`, `textoVencidoAnterior(resumen): string | null`, `textoPagados(resumen): string`, `mensajePagado(vista, hoy): string`, `mensajeDespintado(vista, hoy): string`, `etiquetaOtroMes(vista, hoy): string | null`, `saludo(name: string): string`, `ERROR_GUARDAR = "No se pudo guardar. Revisá la conexión a internet y probá de nuevo."`, `AVISO_SUGERIDO = "⚠ Monto sugerido: igual que los meses anteriores"`.

- [ ] **Step 1: Tests que fallan**

```ts
expect(parseMonto("92.000")).toBe(92000);
expect(parseMonto("92000")).toBe(92000);
expect(parseMonto("$ 92.000")).toBe(92000);
expect(parseMonto("1.234,50")).toBe(1234.5);
expect(parseMonto("  92.000 ")).toBe(92000);
expect(parseMonto("abc")).toBeNull();
expect(parseMonto("0")).toBeNull();
expect(parseMonto("-5")).toBeNull();
expect(textoQuedan(resumen({ quedan: { ARS: 279200, USD: 0 }, mes: "2026-12" }))).toBe("Te quedan $ 279.200 por pagar en diciembre.");
expect(textoQuedan(resumen({ quedan: { ARS: 279200, USD: 12 }, faltanMontos: 2 }))).toBe("Te quedan $ 279.200 y US$ 12 por pagar en diciembre (faltan 2 montos).");
expect(textoQuedan(resumen({ quedan: TOTALES_EN_CERO, faltanMontos: 1 }))).toBe("Te falta anotar 1 monto de diciembre.");
expect(textoQuedan(resumen({ quedan: TOTALES_EN_CERO, faltanMontos: 0 }))).toBe("Ya pagaste todo lo de diciembre.");
expect(textoVencidoAnterior(resumen({ vencidoAnterior: { ARS: 48300, USD: 0 } }))).toBe("Y $ 48.300 que ya vencieron en meses anteriores.");
expect(textoPagados(resumen({ pagados: [a, b, c], totalPagado: { ARS: 166600, USD: 0 } }))).toBe("3 pagos por $ 166.600");
expect(mensajePagado(vistaMetrogasDiciembre, "2026-12-05")).toBe("Listo, Metrogas quedó pagado");
expect(mensajePagado(vistaEdenorNoviembre, "2026-12-05")).toBe("Listo, Edenor de noviembre quedó pagado");
expect(mensajeDespintado(vistaMetrogasDiciembre, "2026-12-05")).toBe("Listo, Metrogas volvió a pendientes");
expect(etiquetaOtroMes(vistaEdenorNoviembre, "2026-12-05")).toBe("de noviembre");
expect(saludo("Usuaria de Prueba")).toBe("¡Hola, Usuaria!");
```

  Más, para los formularios: `validarGasto` con nombre vacío → «Escribí cómo se llama»; `termina` true y `hasta < desde` → «Tiene que ser el mismo mes o uno después de “Desde”»; `diaHabitual` «32» → «Tiene que ser un día del 1 al 31». `validarVencimiento` con monto «abc» → «Escribí el monto con números, por ejemplo 92.000». `aVencimientoInput` de un sugerido sin tocar guarda el monto y la fecha sugeridos.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.** `parseMonto`: sacar «$», «US$» y espacios; los puntos son miles y la coma es decimal; devolver `null` si no queda un número positivo.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add client/src/domain`

---

### Task 15: Cliente: datos, deshacer y vistas armadas

**Files:**
- Create: `client/src/api/hooks.ts`, `client/src/components/undo/UndoToastProvider.tsx`, `client/src/components/undo/useUndoToast.ts`, `client/src/hooks/useVistas.ts`, `client/src/testing/fixtures.ts`
- Modify: `client/src/App.tsx` (envolver con `UndoToastProvider`), `client/src/testing/renderWithProviders.tsx` (lo mismo)
- Test: `client/src/api/hooks.test.tsx`, `client/src/components/undo/UndoToastProvider.test.tsx`, `client/src/hooks/useVistas.test.tsx`

**Interfaces:**
- Consumes: DTOs, `armarVencimientos`, `rangoLoQueViene`, `agruparLoQueViene`, `resumirMes`, `armarPlanilla`, `cumpleFiltros`, `hoyEnArgentina`.
- Produces:
  - Query keys: `QK_TIPOS = ["tipos"]`, `QK_MEDIOS = ["medios"]`, `QK_GASTOS = ["gastos"]`, `QK_VENCIMIENTOS = ["vencimientos"]`.
  - Queries `useTipos()`, `useMedios()`, `useGastos()`, `useAnotados()`.
  - Mutations: `useGuardarVencimiento()` (`{ gastoId, mes, input }`, actualización optimista del cache de anotados con rollback en error, y reemplazo por la respuesta o quitarlo si fue 204); `useCrearGasto()`, `useEditarGasto()`, `useBorrarGasto()`, `useRestaurarGasto()`; `useListaMutations(kind: "tipos" | "medios")` → `{ crear, renombrar, ordenar, quitar }`.
  - `useUndoToast(): { avisar: (mensaje: string, deshacer?: () => void) => void; avisarError: (mensaje: string) => void }`. Un aviso a la vez, abajo al centro, 6 segundos, botón «Deshacer» si hay `deshacer`. Entra deslizándose desde abajo.
  - `useVistas(filtros: Filtros): { isLoading: boolean; isError: boolean; hoy: IsoDate; tipos; medios; gastos; sinGastos: boolean; loQueViene: { grupos: GrupoLoQueViene[]; resumen: ResumenDelMes }; planillaDe: (anio: number) => Planilla }`. Los filtros se aplican a los gastos antes de armar las vistas. El resumen también usa los gastos filtrados.

- [ ] **Step 1: Tests que fallan:** `useGuardarVencimiento` cambia el cache antes de que responda el server y lo restaura si el server responde 500; `UndoToastProvider` muestra el mensaje y al tocar «Deshacer» llama a la función y se cierra; `useVistas` con fetch mockeado y `hoy` fijo (`vi.setSystemTime(new Date("2026-12-05T15:00:00Z"))`) devuelve los grupos esperados y, con `{ tipoId: seguros }`, solo los seguros.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add client`

---

### Task 16: Pantalla «Lo que viene»

**Files:**
- Create: `client/src/pages/LoQueVienePage.tsx`, `client/src/components/vencimientos/Encabezado.tsx`, `client/src/components/vencimientos/FiltrosBar.tsx`, `client/src/components/vencimientos/VencimientoRow.tsx`, `client/src/components/vencimientos/PagadosDelMes.tsx`, `client/src/hooks/usePagar.ts`
- Test: `client/src/pages/LoQueVienePage.test.tsx`, `client/src/hooks/usePagar.test.tsx`

**Interfaces:**
- Consumes: `useVistas`, `useGuardarVencimiento`, `useUndoToast`, `useMe`, `TITULOS_GRUPO`, `describirFiltros`, textos de la Task 14, `CountUp`, `EditorVencimiento` (Task 17: en esta tarea, la fila llama a `onAbrir(vista)` y la página guarda la vista abierta en un estado; el editor se conecta en la Task 17).
- Produces:
  - `usePagar(): { pagar: (vista: VencimientoVista) => void; despintar: (vista: VencimientoVista) => void; enCurso: ReadonlySet<string> }` (claves `claveVencimiento`). Pinta con `inputPagado(vista)`, muestra `mensajePagado` con «Deshacer», que vuelve a `inputDeAnotado(vista.anotado)`. Si falla: `avisarError(ERROR_GUARDAR)`. Mientras un vencimiento está `enCurso`, sus botones quedan deshabilitados.
  - `FiltrosBar({ filtros, tipos, medios, onChange })`: fila «Tipo» y fila «Cómo se paga», con chip «Todos» más un chip por opción; con filtros activos, aviso `describirFiltros(...)` y botón «Ver todos». Los filtros viven en `useState` de la página, empiezan en `SIN_FILTROS` y no se guardan.

- [ ] **Step 1: Tests que fallan** (fetch mockeado, hoy 2026-12-05):
  - se ven «¡Hola, Usuaria!», `textoQuedan`, la línea roja de vencidos anteriores y los títulos «Ya venció», «Esta semana», «Más adelante» en ese orden;
  - una fila sugerida muestra `AVISO_SUGERIDO`; «Ya lo pagué» ahí muestra «¿Pagaste $ 92.000?» con «Sí» y «Fue otro monto»; «Sí» manda `PUT /api/vencimientos/<id>/2026-12` con `{ fecha: "2026-12-15", monto: 92000, pagado: true, noSePaga: false }`; «Fue otro monto» llama a `onAbrir`;
  - una fila sin monto muestra «Falta el monto» y el botón «Anotar monto»;
  - una fila de noviembre muestra «de noviembre»; la de hoy muestra «hoy»; una fecha sugerida muestra «≈ 11 de dic.»;
  - pintar un anotado muestra «Listo, Metrogas quedó pagado» y «Deshacer»; «Deshacer» manda el `PUT` con el estado anterior;
  - **Review Focus 5:** si el `PUT` responde 500, la fila vuelve a «Ya lo pagué» y aparece `ERROR_GUARDAR`; dos clics seguidos en «Ya lo pagué» mandan un solo `PUT`;
  - elegir el chip «Seguros» deja solo los seguros y muestra «Mostrando solo Seguros» con «Ver todos»;
  - «Ya pagados en diciembre» muestra `textoPagados` cerrado; al abrirlo, cada pagado tiene «Despintar»;
  - sin gastos: «Todavía no cargaste ningún gasto.» y el botón «Agregar un gasto» lleva a `/gastos`; con gastos y nada pendiente: «No tenés nada para pagar por ahora.»;
  - mientras carga, «Cargando…»; si falla la carga, «No se pudieron cargar tus gastos. Probá de nuevo en un rato.».
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.** Fila como en el boceto: nombre a 20 px, «{tipo} · {medio}», fecha, monto a 20 px en negrita y un solo botón principal. Bordes y fondos según el estado con `COLORES`: rojo vencido, amarillo punteado sugerido. Clic en la fila (fuera del botón) llama a `onAbrir`. Animaciones: lista con `AnimatePresence` y `motion.div layout`; al pintar, la fila se pone verde y aparece un ✓ con resorte (`scale` de 0 a 1); después de 900 ms se va con `exit` (altura y opacidad a 0, 350 ms). `CountUp` en los montos del encabezado.
- [ ] **Step 4:** → PASS. Correr la app y probar en el navegador pintar, deshacer y filtrar.
- [ ] **Step 5: Stage:** `git add client`

---

### Task 17: Editor de un vencimiento

**Files:**
- Create: `client/src/components/vencimientos/EditorVencimiento.tsx`, `client/src/hooks/useVencimientoEditor.ts`
- Modify: `client/src/pages/LoQueVienePage.tsx` (abrir el editor con la vista elegida)
- Test: `client/src/components/vencimientos/EditorVencimiento.test.tsx`

**Interfaces:**
- Consumes: `valoresDelVencimiento`, `validarVencimiento`, `aVencimientoInput`, `inputDeAnotado`, `useGuardarVencimiento`, `useUndoToast`, `AVISO_SUGERIDO`.
- Produces: `EditorVencimiento({ vista, onClose }: { vista: VencimientoVista | null; onClose: () => void })`. Es un `Dialog` de MUI con `vista !== null` como `open`. La planilla también lo usa.

- [ ] **Step 1: Tests que fallan:**
  - el título es «Metrogas · diciembre»; los campos son «¿Qué día vence?» (`type="date"`) y «¿Cuánto es?» (texto con prefijo «$» o «US$»);
  - «Guardar» manda el `PUT` con los valores y cierra; con el monto «abc» muestra el error de la Task 14 y no manda nada;
  - «Ya lo pagué» guarda con `pagado: true` y cierra; en uno pagado, el botón dice «Despintar»;
  - «Este mes no se paga» guarda `noSePaga: true` (y `pagado: false`); en uno así el enlace dice «Este mes sí se paga»;
  - un sugerido muestra `AVISO_SUGERIDO` y «Confirmar este monto», que guarda el monto sin pagar;
  - después de guardar aparece «Listo, guardado» con «Deshacer», que vuelve a `inputDeAnotado(vista.anotado)`.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.** El estado del formulario vive en `useVencimientoEditor(vista)`. Campos de 56 px de alto como mínimo y etiquetas siempre visibles.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add client`

---

### Task 18: Pantalla «Planilla»

**Files:**
- Create: `client/src/pages/PlanillaPage.tsx`, `client/src/components/planilla/PlanillaTabla.tsx`, `client/src/components/planilla/CeldaVencimiento.tsx`
- Test: `client/src/pages/PlanillaPage.test.tsx`

**Interfaces:**
- Consumes: `useVistas(filtros).planillaDe`, `FiltrosBar`, `EditorVencimiento`, `formatMonto`, `formatFecha`, `formatTotales`, `nombreMesCapitalizado`, `COLORES`.
- Produces: la página en `/planilla`.

- [ ] **Step 1: Tests que fallan:**
  - el encabezado dice «Planilla 2026» con botones «← 2025» y «2027 →»; las columnas son «Enero» a «Diciembre»;
  - hay una fila de grupo por medio (por ejemplo «Visa 1234»), una fila «Total Visa 1234» y al final «Total del mes»;
  - las celdas muestran: un pagado con monto y fecha y el nombre accesible «pagado»; un sugerido con «⚠» y «sugerido»; un vencido con «venció»; «Falta el monto»; una celda vacía para «Todavía no»; «—» donde no vence o no se paga;
  - un total que incluye un sugerido empieza con «≈»; un mes sin nada dice «—»;
  - clic en una celda con vencimiento abre el editor; clic en «—» no hace nada;
  - «2027 →» muestra la planilla de 2027; los filtros funcionan igual que en «Lo que viene».
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.** Tabla con la primera columna fija (`position: sticky`) y scroll horizontal; al entrar en el año actual, scroll hasta la columna del mes actual. Celdas de 120 px de ancho como mínimo, con el monto a 17 px. Colores de celda con `COLORES`. Las celdas con vencimiento son botones (accesibles con teclado).
- [ ] **Step 4:** → PASS. Probar en el navegador con 1280 px de ancho.
- [ ] **Step 5: Stage:** `git add client`

---

### Task 19: Pantalla «Mis gastos»

**Files:**
- Create: `client/src/pages/MisGastosPage.tsx`, `client/src/components/gastos/GastoFormDialog.tsx`, `client/src/components/gastos/GastoItem.tsx`, `client/src/hooks/useGastoForm.ts`
- Test: `client/src/pages/MisGastosPage.test.tsx`

**Interfaces:**
- Consumes: `separarGastos`, `ETIQUETAS_FRECUENCIA`, `valoresIniciales`, `validarGasto`, `aGastoInput`, mutations de gastos, `useUndoToast`.
- Produces: la página en `/gastos`.

- [ ] **Step 1: Tests que fallan:**
  - botón grande «Agregar un gasto»; los activos agrupados por tipo, cada uno con «{medio} · {frecuencia}» (por ejemplo «Visa 1234 · Todos los meses») y los botones «Cambiar» y «Ya no lo pago»;
  - el formulario tiene, en este orden: «¿Cómo se llama?», «¿De qué tipo es?», «¿Cómo se paga?», «¿En qué moneda?» (Pesos / Dólares), «¿Cada cuánto se paga?», «¿Qué día suele vencer? (opcional)», «¿Desde qué mes?», «¿Termina en algún mes?» (No / Sí; con Sí aparece «¿Hasta qué mes?»), más «Guardar» y «Cancelar»;
  - guardar uno nuevo manda `POST /api/gastos` con `aGastoInput(...)`, cierra y avisa «Listo, Edenor quedó agregado»;
  - «Ya no lo pago» manda `PATCH { hasta: "2026-12" }`, avisa «Listo, Edenor quedó dado de baja» con «Deshacer» (`PATCH { hasta: null }`);
  - «Dados de baja (1)» empieza cerrado; adentro cada uno tiene «Lo vuelvo a pagar» y «Borrar»; «Borrar» manda `DELETE` y avisa «Listo, Edenor quedó borrado» con «Deshacer» (`POST /restaurar`);
  - sin gastos: «Todavía no cargaste ningún gasto. Empezá con “Agregar un gasto”.».
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar.** Tipo, medio, moneda, frecuencia y «¿Termina?» como grupos de botones grandes (`ToggleButtonGroup`) cuando tienen 6 opciones o menos, y como `Select` si tienen más. Las animaciones de entrada y salida de la lista usan `motion.div layout`.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add client`

---

### Task 20: Pantalla «Ajustes»

**Files:**
- Create: `client/src/pages/AjustesPage.tsx`, `client/src/components/ajustes/ListaEditable.tsx`
- Test: `client/src/pages/AjustesPage.test.tsx`

**Interfaces:**
- Consumes: `useTipos`, `useMedios`, `useListaMutations`, `useLogout`, `useUndoToast`.
- Produces: la página en `/ajustes`.

- [ ] **Step 1: Tests que fallan:**
  - secciones «Tipos de gasto» y «Formas de pago», cada ítem con «Cambiar nombre», «Subir», «Bajar» y «Quitar» («Subir» deshabilitado en el primero, «Bajar» en el último), más un campo «Agregar» con su botón;
  - «Subir» manda `PUT /api/tipos/orden` con el orden nuevo;
  - «Quitar» de uno en uso: el server responde 409 y aparece «No se puede quitar: lo usa algún gasto.»; quitar uno libre avisa «Listo, Impuestos quedó quitado» con «Deshacer» (lo vuelve a crear con el mismo nombre y orden);
  - el botón «Salir» llama a `POST /api/auth/logout` y vuelve al login.
- [ ] **Step 2:** → FAIL.
- [ ] **Step 3: Implementar** `ListaEditable({ titulo, items, kind })` y usarlo en las dos secciones.
- [ ] **Step 4:** → PASS.
- [ ] **Step 5: Stage:** `git add client`

---

### Task 21: Verificación completa y publicación

**Files:**
- Modify: `README.md` si algo de la puesta en marcha cambió.

- [ ] **Step 1:** `bun run test` → todos PASS. `bun run typecheck` → sin errores. `bun run build` → genera `client/dist`.
- [ ] **Step 2: Credenciales.** Pedirle al usuario un cliente OAuth de Google de prueba (redirect URI `http://localhost:5174/api/auth/google/callback`) y su mail para `ALLOWED_EMAILS` del `.env` local. No inventar credenciales ni saltear el login.
- [ ] **Step 3: Recorrido en el navegador** (`docker compose up -d`, `bun run dev`, 1280 px de ancho): entrar con Google; agregar 4 gastos (uno en dólares, uno bimestral, una tarjeta nueva en Ajustes); anotar montos de dos meses seguidos iguales en uno y ver la sugerencia del mes siguiente con su aviso; pintar con y sin sugerencia; deshacer; filtrar; abrir la planilla y editar una celda; dar de baja y borrar con deshacer; probar «Reducir movimiento» del sistema y ver que no hay animaciones. Sacar capturas de «Lo que viene» y de la planilla.
- [ ] **Step 4: Publicación.** Con el usuario, siguiendo el README: repo en GitHub, Atlas, cliente OAuth de producción y proyecto de Vercel con las seis variables. Verificar en la URL de Vercel que entra con Google, que un mail fuera de la lista ve «Ese mail no tiene permiso para entrar.» y que `GET /api/health` responde `{ "status": "ok" }`.
- [ ] **Step 5:** Dejar todo en el índice (`git add -A`) y avisar al usuario. No hacer commit salvo que lo pida.
