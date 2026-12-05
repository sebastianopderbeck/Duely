import { isoDateSchema, type IsoDate, type VencimientoDTO, type VencimientoInput, type VencimientoVista } from "@vencimientos/shared";
import { montoATexto, parseMonto } from "./montoInput.js";

export interface VencimientoFormValues {
  fecha: IsoDate;
  monto: string;
}

export interface CambiosDeEstado {
  pagado: boolean;
  noSePaga: boolean;
}

interface OpcionesDeValidacion {
  pagado: boolean;
}

const SIN_NADA_ANOTADO: VencimientoInput = { fecha: null, monto: null, pagado: false, noSePaga: false };

export const valoresDelVencimiento = ({ fecha, monto }: VencimientoVista): VencimientoFormValues => ({
  fecha,
  monto: montoATexto(monto),
});

export const validarVencimiento = (
  { fecha, monto }: VencimientoFormValues, { pagado }: OpcionesDeValidacion = { pagado: false },
): Map<keyof VencimientoFormValues, string> => {
  const errores = new Map<keyof VencimientoFormValues, string>();
  if (!isoDateSchema.safeParse(fecha).success) errores.set("fecha", "Elegí una fecha");
  const sinMonto = monto.trim() === "";
  if (sinMonto && pagado) errores.set("monto", "Escribí cuánto pagaste");
  if (!sinMonto && parseMonto(monto) === null) errores.set("monto", "Escribí el monto con números, por ejemplo 92.000");
  return errores;
};

export const aVencimientoInput = (
  { fecha, monto }: VencimientoFormValues, { anotado }: VencimientoVista, { pagado, noSePaga }: CambiosDeEstado,
): VencimientoInput => {
  if (noSePaga) return { fecha: anotado?.fecha ?? null, monto: anotado?.monto ?? null, pagado: false, noSePaga: true };
  return { fecha, monto: parseMonto(monto), pagado, noSePaga: false };
};

export const inputDeAnotado = (anotado: VencimientoDTO | null): VencimientoInput => {
  if (anotado === null) return SIN_NADA_ANOTADO;
  const { fecha, monto, pagado, noSePaga } = anotado;
  return { fecha, monto, pagado, noSePaga };
};

export const inputPagado = ({ fecha, monto }: VencimientoVista): VencimientoInput => ({
  fecha,
  monto,
  pagado: true,
  noSePaga: false,
});

export const inputDespintado = ({ fecha, monto, anotado }: VencimientoVista): VencimientoInput => ({
  fecha: anotado?.fecha ?? fecha,
  monto: anotado?.monto ?? monto,
  pagado: false,
  noSePaga: false,
});
