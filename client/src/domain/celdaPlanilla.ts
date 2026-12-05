import { formatMonto, formatTotales, type IsoDate, type TotalMes, type VencimientoVista } from "@vencimientos/shared";
import { aspectoDe, type Aspecto } from "./aspecto.js";
import { textoFecha, textoMonto } from "./fila.js";
import { mesLegible } from "./textos.js";

export const SIN_VENCIMIENTO = "—";

export interface ContenidoCelda {
  aspecto: Aspecto;
  principal: string;
  secundario: string | null;
  estado: string | null;
  abre: boolean;
}

const ESTADO_POR_ASPECTO = new Map<Aspecto, string>([
  ["vencido", "venció"],
  ["sugerido", "sugerido"],
  ["faltaMonto", "falta el monto"],
  ["pagado", "pagado"],
  ["noSePaga", "no se paga"],
  ["todaviaNo", "todavía no"],
]);

const SIN_FECHA = new Set<Aspecto>(["noSePaga", "todaviaNo"]);

const NO_VENCE: ContenidoCelda = { aspecto: "noSePaga", principal: SIN_VENCIMIENTO, secundario: null, estado: "no vence", abre: false };

const principalDe = (vista: VencimientoVista, aspecto: Aspecto): string => {
  if (aspecto === "noSePaga") return SIN_VENCIMIENTO;
  if (aspecto === "todaviaNo") return "";
  return vista.montoSugerido ? `⚠ ${textoMonto(vista)}` : textoMonto(vista);
};

export const contenidoCelda = (vista: VencimientoVista | null, hoy: IsoDate): ContenidoCelda => {
  if (vista === null) return NO_VENCE;
  const aspecto = aspectoDe(vista);
  return {
    aspecto,
    principal: principalDe(vista, aspecto),
    secundario: SIN_FECHA.has(aspecto) ? null : textoFecha(vista, hoy),
    estado: ESTADO_POR_ASPECTO.get(aspecto) ?? null,
    abre: true,
  };
};

const montoLeido = ({ monto, noSePaga, gasto }: VencimientoVista): string | null =>
  monto === null || noSePaga ? null : formatMonto(monto, gasto.moneda);

export const etiquetaCelda = (vista: VencimientoVista, { secundario, estado }: ContenidoCelda, hoy: IsoDate): string => {
  const partes = [montoLeido(vista), secundario, estado].filter((parte): parte is string => parte !== null);
  return `${vista.gasto.nombre}, ${mesLegible(vista.mes, hoy)}: ${partes.join(", ")}`;
};

export const textoTotalMes = ({ total, incluyeSugerido, vacio }: TotalMes): string =>
  vacio ? SIN_VENCIMIENTO : formatTotales(total, incluyeSugerido);
