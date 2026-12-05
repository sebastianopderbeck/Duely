import type { DeudaDTO, PagoDTO } from "../dtos.js";
import type { Moneda } from "./formato.js";
import { mesDe, type Mes } from "./mes.js";
import { sumarPorMoneda, type Totales } from "./totales.js";

export interface ResumenDeuda {
  total: number;
  pagado: number;
  falta: number;
  deMas: number;
  porcentaje: number;
  saldada: boolean;
}

export interface PagosDelMes {
  mes: Mes;
  pagos: PagoDTO[];
}

export interface DeudasSeparadas {
  pendientes: DeudaDTO[];
  saldadas: DeudaDTO[];
}

const CENTAVOS = 100;
const PORCENTAJE_COMPLETO = 100;
const PORCENTAJE_MAXIMO_SIN_SALDAR = 99;
const PORCENTAJE_MINIMO_CON_PAGOS = 1;
const DIFERENCIA_QUE_NO_CUENTA = new Map<Moneda, number>([["ARS", 0], ["USD", 1]]);

export const redondearCentavos = (monto: number): number => Math.round(monto * CENTAVOS) / CENTAVOS;

export const valorDelPago = ({ pesos, cambio }: PagoDTO, moneda: Moneda): number => {
  if (moneda === "ARS") return pesos;
  return cambio === null ? 0 : redondearCentavos(pesos / cambio);
};

const porcentajePagado = (pagado: number, total: number, saldada: boolean): number => {
  if (saldada) return PORCENTAJE_COMPLETO;
  if (pagado === 0) return 0;
  const redondeado = Math.round((pagado / total) * PORCENTAJE_COMPLETO);
  return Math.min(PORCENTAJE_MAXIMO_SIN_SALDAR, Math.max(PORCENTAJE_MINIMO_CON_PAGOS, redondeado));
};

export const resumirDeuda = ({ moneda, total, pagos }: DeudaDTO): ResumenDeuda => {
  const pagado = redondearCentavos(pagos.reduce((suma, pago) => suma + valorDelPago(pago, moneda), 0));
  const diferencia = redondearCentavos(pagado - total);
  const casiJusto = Math.abs(diferencia) < (DIFERENCIA_QUE_NO_CUENTA.get(moneda) ?? 0);
  const saldada = diferencia >= 0 || casiJusto;
  return {
    total,
    pagado,
    falta: saldada ? 0 : -diferencia,
    deMas: diferencia > 0 && !casiJusto ? diferencia : 0,
    porcentaje: porcentajePagado(pagado, total, saldada),
    saldada,
  };
};

const masNuevoPrimero = (a: PagoDTO, b: PagoDTO): number => b.fecha.localeCompare(a.fecha);

export const pagosPorMes = (pagos: PagoDTO[]): PagosDelMes[] => {
  const ordenados = [...pagos].sort(masNuevoPrimero);
  const meses = [...new Set(ordenados.map(({ fecha }) => mesDe(fecha)))];
  return meses.map((mes) => ({ mes, pagos: ordenados.filter(({ fecha }) => mesDe(fecha) === mes) }));
};

export const separarDeudas = (deudas: DeudaDTO[]): DeudasSeparadas => ({
  pendientes: deudas.filter((deuda) => !resumirDeuda(deuda).saldada),
  saldadas: deudas.filter((deuda) => resumirDeuda(deuda).saldada),
});

export const faltaEnTotal = (deudas: DeudaDTO[]): Totales => {
  const { ARS, USD } = sumarPorMoneda(deudas.map((deuda) => ({ moneda: deuda.moneda, monto: resumirDeuda(deuda).falta })));
  return { ARS: redondearCentavos(ARS), USD: redondearCentavos(USD) };
};

export const ultimoCambio = ({ pagos }: DeudaDTO): number | null =>
  [...pagos].sort(masNuevoPrimero).find(({ cambio }) => cambio !== null)?.cambio ?? null;

export const pagoNuevo = (antes: DeudaDTO, despues: DeudaDTO): PagoDTO | null =>
  despues.pagos.find(({ id }) => !antes.pagos.some((previo) => previo.id === id)) ?? null;

export const deudaConId = (deudas: DeudaDTO[], id: string): DeudaDTO | null => deudas.find((deuda) => deuda.id === id) ?? null;
