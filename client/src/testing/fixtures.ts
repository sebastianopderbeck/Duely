import { TOTALES_EN_CERO, type ResumenDelMes } from "@vencimientos/shared";

export * from "../../../shared/src/domain/fixtures.test-helpers.js";

export const resumen = (extra: Partial<ResumenDelMes> = {}): ResumenDelMes => ({
  mes: "2026-12",
  quedan: TOTALES_EN_CERO,
  quedanIncluyeSugerido: false,
  faltanMontos: 0,
  vencidoAnterior: TOTALES_EN_CERO,
  pagados: [],
  totalPagado: TOTALES_EN_CERO,
  ...extra,
});
