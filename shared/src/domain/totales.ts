import { formatMonto, type Moneda } from "./formato.js";

export interface Totales {
  ARS: number;
  USD: number;
}

export const TOTALES_EN_CERO: Totales = { ARS: 0, USD: 0 };

export const sumarPorMoneda = (items: { moneda: Moneda; monto: number }[]): Totales =>
  items.reduce<Totales>((acumulado, { moneda, monto }) => ({ ...acumulado, [moneda]: acumulado[moneda] + monto }), TOTALES_EN_CERO);

export const estaEnCero = ({ ARS, USD }: Totales): boolean => ARS === 0 && USD === 0;

export const formatTotales = (totales: Totales, aproximado: boolean): string => {
  const partes = [
    totales.ARS !== 0 ? formatMonto(totales.ARS, "ARS") : null,
    totales.USD !== 0 ? formatMonto(totales.USD, "USD") : null,
  ].filter((parte): parte is string => parte !== null);
  const texto = partes.length === 0 ? formatMonto(0, "ARS") : partes.join(" y ");
  return aproximado ? `≈ ${texto}` : texto;
};
