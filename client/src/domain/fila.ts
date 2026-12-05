import {
  formatFecha, formatMonto, nombreMes, type GastoDTO, type IsoDate, type ItemListaDTO, type Mes, type VencimientoVista,
} from "@vencimientos/shared";
import { mesLegible } from "./textos.js";

const nombreDe = (items: ItemListaDTO[], id: string): string | null => items.find((item) => item.id === id)?.nombre ?? null;

export const textoFecha = ({ fecha, fechaSugerida }: VencimientoVista, hoy: IsoDate): string => {
  const dia = fecha === hoy ? "hoy" : formatFecha(fecha);
  return fechaSugerida ? `≈ ${dia}` : dia;
};

export const textoMonto = ({ monto, gasto }: VencimientoVista): string =>
  monto === null ? "Falta el monto" : formatMonto(monto, gasto.moneda);

export const descripcionGasto = ({ tipoId, medioId }: GastoDTO, tipos: ItemListaDTO[], medios: ItemListaDTO[]): string =>
  [nombreDe(tipos, tipoId), nombreDe(medios, medioId)].filter((parte): parte is string => parte !== null).join(" · ");

export const preguntaPagaste = (vista: VencimientoVista): string => `¿Pagaste ${textoMonto(vista)}?`;

export const tituloEditor = (vista: VencimientoVista, hoy: IsoDate): string => `${vista.gasto.nombre} · ${mesLegible(vista.mes, hoy)}`;

export const tituloPagados = (mes: Mes): string => `Ya pagados en ${nombreMes(mes)}`;
