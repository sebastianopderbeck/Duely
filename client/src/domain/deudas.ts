import {
  estaEnCero, faltaEnTotal, formatFecha, formatMonto, formatTotales, nombreMesCapitalizado, resumirDeuda, valorDelPago,
  type DeudaDTO, type IsoDate, type Mes, type Moneda, type PagoDTO,
} from "@duely/shared";
import { GUARDADO } from "./textos.js";

export interface TextoPago {
  fecha: string;
  detalle: string | null;
  valor: string;
}

export const RUTA_DEUDAS = "/deudas";
export const TITULO_DEUDAS = "Deudas";
export const AGREGAR_DEUDA = "Agregar una deuda";
export const ANOTAR_PAGO = "Anotar un pago";
export const VER_PAGOS = "Ver los pagos";
export const VOLVER_A_DEUDAS = "Volver a Deudas";
export const CAMBIAR_DEUDA = "Cambiar la deuda";
export const BORRAR_DEUDA = "Borrar la deuda";
export const SIN_DEUDAS = "Todavía no anotaste ninguna deuda. Empezá con “Agregar una deuda”.";
export const SIN_PAGOS = "Todavía no anotaste ningún pago.";
export const ERROR_CARGA_DEUDAS = "No se pudieron cargar las deudas. Probá de nuevo en un rato.";
export const DEUDA_NO_ENCONTRADA = "No encontramos esa deuda. Puede que la hayas borrado.";
export const NADIE_DEBE = "Nadie te debe plata por ahora.";

const anioDe = (fecha: IsoDate): string => fecha.slice(0, 4);

const fechaLegible = (fecha: IsoDate, hoy: IsoDate): string =>
  anioDe(fecha) === anioDe(hoy) ? formatFecha(fecha) : `${formatFecha(fecha)} de ${anioDe(fecha)}`;

export const rutaDeuda = (id: string): string => `${RUTA_DEUDAS}/${id}`;

export const textoTotal = (deuda: DeudaDTO): string => {
  const verbo = resumirDeuda(deuda).saldada ? "Te debía" : "Te debe";
  return `${verbo} ${formatMonto(deuda.total, deuda.moneda)}`;
};

export const textoPagado = (deuda: DeudaDTO): string => {
  const { pagado, porcentaje } = resumirDeuda(deuda);
  return `Ya te pagó ${formatMonto(pagado, deuda.moneda)} (${porcentaje} %)`;
};

export const textoFalta = (deuda: DeudaDTO): string => {
  const { falta, deMas, saldada } = resumirDeuda(deuda);
  if (deMas > 0) return `Te pagó ${formatMonto(deMas, deuda.moneda)} de más`;
  if (saldada) return "¡Ya te pagó todo!";
  return `Falta ${formatMonto(falta, deuda.moneda)}`;
};

export const textoTeDeben = (deudas: DeudaDTO[]): string => {
  const falta = faltaEnTotal(deudas);
  return estaEnCero(falta) ? NADIE_DEBE : `Te deben ${formatTotales(falta, false)} en total.`;
};

export const tituloSaldadas = (cantidad: number): string => `Ya terminaron de pagarte (${cantidad})`;

export const textoPago = (pago: PagoDTO, moneda: Moneda): TextoPago => ({
  fecha: formatFecha(pago.fecha),
  detalle: moneda === "USD" && pago.cambio !== null ? `${formatMonto(pago.pesos, "ARS")} a ${formatMonto(pago.cambio, "ARS")}` : null,
  valor: formatMonto(valorDelPago(pago, moneda), moneda),
});

export const tituloMesDePagos = (mes: Mes): string => `${nombreMesCapitalizado(mes)} ${mes.slice(0, 4)}`;

export const tituloDeudaForm = (deuda: DeudaDTO | null): string => (deuda === null ? AGREGAR_DEUDA : `Cambiar la deuda de ${deuda.persona}`);

export const tituloPagoForm = (deuda: DeudaDTO, pago: PagoDTO | null): string =>
  pago === null ? `Pago de ${deuda.persona}` : `Cambiar el pago de ${deuda.persona}`;

export const mensajeDeudaAgregada = (persona: string): string => `Listo, anotaste la deuda de ${persona}`;

export const mensajeDeudaBorrada = (persona: string): string => `Borraste la deuda de ${persona}`;

export const mensajePagoBorrado = (pago: PagoDTO, hoy: IsoDate): string => `Borraste el pago del ${fechaLegible(pago.fecha, hoy)}`;

const ANOTADO = "Listo, anotado";

const festejo = (persona: string): string => `¡${persona} terminó de pagarte!`;

const terminoDePagar = (antes: DeudaDTO, despues: DeudaDTO): boolean => !resumirDeuda(antes).saldada && resumirDeuda(despues).saldada;

export const mensajePagoAnotado = (antes: DeudaDTO, despues: DeudaDTO): string => {
  if (terminoDePagar(antes, despues)) return festejo(despues.persona);
  const { falta, saldada } = resumirDeuda(despues);
  if (saldada) return ANOTADO;
  return `${ANOTADO}. A ${despues.persona} le falta ${formatMonto(falta, despues.moneda)}`;
};

export const mensajeCambioGuardado = (antes: DeudaDTO, despues: DeudaDTO): string =>
  terminoDePagar(antes, despues) ? festejo(despues.persona) : GUARDADO;

const NOMBRES_DE_MONEDA = new Map<Moneda, string>([["ARS", "pesos"], ["USD", "dólares"]]);

const PREGUNTAS_DE_PESOS = new Map<Moneda, string>([["ARS", "¿Cuánto te pagó?"], ["USD", "¿Cuántos pesos te dio?"]]);

export const PREGUNTA_PERSONA = "¿Quién te debe?";
export const PREGUNTA_MONEDA = "¿En qué moneda es la deuda?";
export const PREGUNTA_TOTAL = "¿Cuánto te debe en total?";
export const PREGUNTA_FECHA_DE_PAGO = "¿Qué día te pagó?";
export const PREGUNTA_CAMBIO = "¿A cuánto estaba el dólar?";

export const etiquetaBarra = (deuda: DeudaDTO): string => `${deuda.persona} ya te pagó el ${resumirDeuda(deuda).porcentaje} %`;

export const etiquetaPago = (pago: PagoDTO): string => `Pago del ${formatFecha(pago.fecha)}`;

export const preguntaPesos = (moneda: Moneda): string => PREGUNTAS_DE_PESOS.get(moneda) ?? "";

export const textoMonedaFija = (moneda: Moneda): string =>
  `Es en ${NOMBRES_DE_MONEDA.get(moneda) ?? ""}. No se puede cambiar porque ya tiene pagos anotados.`;

export const encabezadoDeDeudas = (deudas: DeudaDTO[]): string => (deudas.length === 0 ? SIN_DEUDAS : textoTeDeben(deudas));
