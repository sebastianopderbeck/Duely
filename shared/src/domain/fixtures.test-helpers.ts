import type { GastoDTO, ItemListaDTO, VencimientoDTO } from "../dtos.js";
import type { VencimientoVista } from "./vencimientos.js";

export const TIPO_CASA: ItemListaDTO = { id: "tipo-casa", nombre: "Casa", orden: 0 };
export const TIPO_SEGUROS: ItemListaDTO = { id: "tipo-seguros", nombre: "Seguros", orden: 1 };
export const TIPO_SUSCRIPCIONES: ItemListaDTO = { id: "tipo-suscripciones", nombre: "Suscripciones", orden: 2 };
export const TIPOS: ItemListaDTO[] = [TIPO_CASA, TIPO_SEGUROS, TIPO_SUSCRIPCIONES];

export const MEDIO_VISA: ItemListaDTO = { id: "medio-visa", nombre: "Visa 1234", orden: 0 };
export const MEDIO_TRANSFERENCIA: ItemListaDTO = { id: "medio-transferencia", nombre: "Transferencia", orden: 1 };
export const MEDIO_EFECTIVO: ItemListaDTO = { id: "medio-efectivo", nombre: "Efectivo", orden: 2 };
export const MEDIOS: ItemListaDTO[] = [MEDIO_VISA, MEDIO_TRANSFERENCIA, MEDIO_EFECTIVO];

export const gasto = (id: string, nombre: string, extra: Partial<GastoDTO> = {}): GastoDTO => ({
  id,
  nombre,
  tipoId: TIPO_CASA.id,
  medioId: MEDIO_TRANSFERENCIA.id,
  moneda: "ARS",
  frecuencia: "mensual",
  diaHabitual: null,
  desde: "2026-10",
  hasta: null,
  cargadoEn: extra.desde ?? "2026-10",
  ...extra,
});

export const anotado = (mes: string, monto: number | null, extra: Partial<VencimientoDTO> = {}): VencimientoDTO => ({
  gastoId: "gasto",
  mes,
  fecha: null,
  monto,
  pagado: false,
  pagadoEn: null,
  noSePaga: false,
  ...extra,
});

export const vista = (gastoBase: GastoDTO, mes: string, fecha: string, extra: Partial<VencimientoVista> = {}): VencimientoVista => ({
  gasto: gastoBase,
  mes,
  fecha,
  fechaSugerida: false,
  monto: 1000,
  montoSugerido: false,
  pagado: false,
  noSePaga: false,
  vencido: false,
  estado: "anotado",
  anotado: null,
  ...extra,
});
