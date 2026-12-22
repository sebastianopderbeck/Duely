import { estaEnCero, formatTotales, mesDe, nombreMes, type IsoDate, type Mes, type ResumenDelMes, type VencimientoVista } from "@duely/shared";

export const ERROR_GUARDAR = "No se pudo guardar. Revisá la conexión a internet y probá de nuevo.";
export const AVISO_SUGERIDO = "⚠ Monto sugerido: igual que los meses anteriores";
export const CARGANDO = "Cargando…";
export const ERROR_CARGA = "No se pudieron cargar tus gastos. Probá de nuevo en un rato.";
export const SIN_GASTOS = "Todavía no cargaste ningún gasto.";
export const NADA_PENDIENTE = "No tenés nada para pagar por ahora.";

export const plural = (cantidad: number, singular: string, varios: string): string => (cantidad === 1 ? singular : varios);

const anioDe = (mes: string): string => mes.slice(0, 4);

export const textoQuedan = ({ mes, quedan, quedanIncluyeSugerido, faltanMontos }: ResumenDelMes): string => {
  const nombre = nombreMes(mes);
  const montos = `${faltanMontos} ${plural(faltanMontos, "monto", "montos")}`;
  if (estaEnCero(quedan) && faltanMontos === 0) return `Ya pagaste todo lo de ${nombre}.`;
  if (estaEnCero(quedan)) return `Te falta anotar ${montos} de ${nombre}.`;
  const faltan = faltanMontos === 0 ? "" : ` (${plural(faltanMontos, "falta", "faltan")} ${montos})`;
  return `Te quedan ${formatTotales(quedan, quedanIncluyeSugerido)} por pagar en ${nombre}${faltan}.`;
};

export const textoVencidoAnterior = ({ vencidoAnterior }: ResumenDelMes): string | null =>
  estaEnCero(vencidoAnterior) ? null : `Y ${formatTotales(vencidoAnterior, false)} que ya vencieron en meses anteriores.`;

export const textoPagados = ({ pagados, totalPagado }: ResumenDelMes): string => {
  const cantidad = pagados.length;
  if (cantidad === 0) return "Todavía ninguno";
  return `${cantidad} ${plural(cantidad, "pago", "pagos")} por ${formatTotales(totalPagado, false)}`;
};

export const GUARDADO = "Listo, guardado";
export const AVISO_NO_SE_PAGA = "Este mes no se paga, así que no suma ni aparece como pendiente.";

export const mesLegible = (mes: Mes, hoy: IsoDate): string =>
  anioDe(mes) === anioDe(hoy) ? nombreMes(mes) : `${nombreMes(mes)} de ${anioDe(mes)}`;

export const etiquetaFueraDelMes = ({ mes }: VencimientoVista, mesQueSeVe: Mes, hoy: IsoDate): string | null =>
  mes === mesQueSeVe ? null : `de ${mesLegible(mes, hoy)}`;

export const etiquetaOtroMes = (vista: VencimientoVista, hoy: IsoDate): string | null =>
  etiquetaFueraDelMes(vista, mesDe(hoy), hoy);

export const nombreConMes = (vista: VencimientoVista, hoy: IsoDate): string => {
  const etiqueta = etiquetaOtroMes(vista, hoy);
  return etiqueta === null ? vista.gasto.nombre : `${vista.gasto.nombre} ${etiqueta}`;
};

export const mensajePagado = (vista: VencimientoVista, hoy: IsoDate): string => `Listo, ${nombreConMes(vista, hoy)} quedó pagado`;

export const mensajeDespintado = (vista: VencimientoVista, hoy: IsoDate): string =>
  `Listo, ${nombreConMes(vista, hoy)} volvió a pendientes`;

export const saludo = (name: string): string => {
  const [primerNombre] = name.trim().split(/\s+/);
  return primerNombre ? `¡Hola, ${primerNombre}!` : "¡Hola!";
};

export const ERROR_SALIR = "No se pudo salir. Revisá la conexión a internet y probá de nuevo.";

export const entrasteCon = (email: string): string => `Entraste con ${email}`;
