import { formatMonto, valorDelPago, type IsoDate, type Moneda, type PagoDTO, type PagoInput } from "@vencimientos/shared";
import { montoATexto, parseMonto } from "./montoInput.js";

export interface PagoFormValues {
  fecha: IsoDate;
  pesos: string;
  cambio: string;
}

export type ErroresDePago = Map<keyof PagoFormValues, string>;

interface Regla {
  campo: keyof PagoFormValues;
  mensaje: string;
  incumple: (valores: PagoFormValues, moneda: Moneda) => boolean;
}

const REGLAS: Regla[] = [
  { campo: "pesos", mensaje: "Escribí cuántos pesos te dio, por ejemplo 1.400.000", incumple: ({ pesos }) => parseMonto(pesos) === null },
  {
    campo: "cambio",
    mensaje: "Escribí a cuánto estaba el dólar, por ejemplo 1.400",
    incumple: ({ cambio }, moneda) => moneda === "USD" && parseMonto(cambio) === null,
  },
];

export const valoresDePago = (pago: PagoDTO | null, hoy: IsoDate): PagoFormValues =>
  pago === null
    ? { fecha: hoy, pesos: "", cambio: "" }
    : { fecha: pago.fecha, pesos: montoATexto(pago.pesos), cambio: montoATexto(pago.cambio) };

export const validarPago = (valores: PagoFormValues, moneda: Moneda): ErroresDePago =>
  new Map(REGLAS.filter(({ incumple }) => incumple(valores, moneda)).map(({ campo, mensaje }) => [campo, mensaje]));

export const aPagoInput = ({ fecha, pesos, cambio }: PagoFormValues, moneda: Moneda): PagoInput => ({
  fecha,
  pesos: parseMonto(pesos) ?? 0,
  cambio: moneda === "USD" ? parseMonto(cambio) : null,
});

export const textoEquivalente = (valores: PagoFormValues, moneda: Moneda): string | null => {
  const pesos = parseMonto(valores.pesos);
  const cambio = parseMonto(valores.cambio);
  if (moneda !== "USD" || pesos === null || cambio === null) return null;
  return `Son ${formatMonto(valorDelPago({ id: "", fecha: valores.fecha, pesos, cambio }, "USD"), "USD")}`;
};

export const textoUltimoCambio = (cambio: number | null): string | null =>
  cambio === null ? null : `La última vez lo anotaste a ${formatMonto(cambio, "ARS")}.`;

export const inputDelPago = ({ fecha, pesos, cambio }: PagoDTO): PagoInput => ({ fecha, pesos, cambio });
