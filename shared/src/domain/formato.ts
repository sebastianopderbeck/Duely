import { diaDe, type IsoDate, type Mes } from "./mes.js";

export const MONEDAS = ["ARS", "USD"] as const;
export type Moneda = (typeof MONEDAS)[number];

const PREFIJOS = new Map<Moneda, string>([["ARS", "$"], ["USD", "US$"]]);

const NOMBRES_DE_MES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const ABREVIATURAS_DE_MES = [
  "ene.", "feb.", "mar.", "abr.", "may.", "jun.",
  "jul.", "ago.", "sep.", "oct.", "nov.", "dic.",
];

const numeroEntero = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const numeroConCentavos = new Intl.NumberFormat("es-AR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const indiceDeMes = (mes: Mes): number => Number(mes.slice(5, 7)) - 1;

export const prefijoMoneda = (moneda: Moneda): string => PREFIJOS.get(moneda) ?? "$";

export const formatMonto = (monto: number, moneda: Moneda): string => {
  const numero = Number.isInteger(monto) ? numeroEntero.format(monto) : numeroConCentavos.format(monto);
  return `${prefijoMoneda(moneda)} ${numero}`;
};

export const formatFecha = (fecha: IsoDate): string => `${diaDe(fecha)} de ${ABREVIATURAS_DE_MES[indiceDeMes(fecha)]}`;

export const nombreMes = (mes: Mes): string => NOMBRES_DE_MES[indiceDeMes(mes)];

export const nombreMesCapitalizado = (mes: Mes): string => {
  const nombre = nombreMes(mes);
  return nombre.charAt(0).toUpperCase() + nombre.slice(1);
};
