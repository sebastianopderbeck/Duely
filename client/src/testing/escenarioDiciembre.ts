import type { GastoDTO, MeDTO, VencimientoDTO } from "@vencimientos/shared";
import { MEDIOS, MEDIO_VISA, TIPOS, TIPO_SEGUROS, TIPO_SUSCRIPCIONES, anotado, gasto } from "./fixtures.js";
import { respond, rutasDeDatos, type DatosDePrueba, type Handler } from "./stubApi.js";

export const HOY = "2026-12-05";
export const AHORA = new Date("2026-12-05T15:00:00Z");
export const ME: MeDTO = { email: "usuaria@test.dev", name: "Usuaria de Prueba" };

export const EDENOR = gasto("g-edenor", "Edenor", { diaHabitual: 20 });
export const METROGAS = gasto("g-metrogas", "Metrogas", { medioId: MEDIO_VISA.id, desde: "2026-12" });
export const AYSA = gasto("g-aysa", "Aysa", { diaHabitual: 11, desde: "2026-12" });
export const SEGURO = gasto("g-seguro", "Seguro camioneta", { tipoId: TIPO_SEGUROS.id, medioId: MEDIO_VISA.id });
export const TELECENTRO = gasto("g-telecentro", "Telecentro", { desde: "2026-12" });
export const NETFLIX = gasto("g-netflix", "Netflix", { tipoId: TIPO_SUSCRIPCIONES.id, medioId: MEDIO_VISA.id, desde: "2026-12" });

const pagado = (gastoId: string, mes: string, monto: number, fecha: string): VencimientoDTO =>
  anotado(mes, monto, { gastoId, fecha, pagado: true, pagadoEn: `${fecha}T12:00:00.000Z` });

export const METROGAS_DICIEMBRE = anotado("2026-12", 31200, { gastoId: METROGAS.id, fecha: "2026-12-09" });
export const NETFLIX_DICIEMBRE = pagado(NETFLIX.id, "2026-12", 8000, "2026-12-02");

export const GASTOS: GastoDTO[] = [EDENOR, METROGAS, AYSA, SEGURO, TELECENTRO, NETFLIX];

export const ANOTADOS: VencimientoDTO[] = [
  pagado(EDENOR.id, "2026-10", 40000, "2026-10-20"),
  anotado("2026-11", 48300, { gastoId: EDENOR.id, fecha: "2026-11-20" }),
  METROGAS_DICIEMBRE,
  pagado(SEGURO.id, "2026-10", 92000, "2026-10-15"),
  pagado(SEGURO.id, "2026-11", 92000, "2026-11-15"),
  anotado("2026-12", 15000, { gastoId: TELECENTRO.id, fecha: "2026-12-05" }),
  NETFLIX_DICIEMBRE,
];

export const DATOS: DatosDePrueba = { tipos: TIPOS, medios: MEDIOS, gastos: GASTOS, anotados: ANOTADOS };

export const rutasDelEscenario = (datos: DatosDePrueba = DATOS, extra: [string, Handler][] = []): Map<string, Handler> =>
  new Map([["GET /api/auth/me", () => respond(ME)], ...rutasDeDatos(datos), ...extra]);
