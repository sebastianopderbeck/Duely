import {
  estaEnCero, formatMonto, formatTotales, mesDe, nombreMes, nombreMesCapitalizado, sumarMeses,
  type IsoDate, type Mes, type ParteDeTipo, type ResumenInicio, type Totales, type VencimientoVista,
} from "@duely/shared";
import type { Aspecto } from "./aspecto.js";
import { nombreConMes, plural } from "./textos.js";

export type TonoDeAviso = "error" | "sugerido" | "normal" | "tranquilo";

export type ClaveDeAviso = "vencido" | "estaSemana" | "faltaMonto";

export interface Aviso {
  clave: ClaveDeAviso;
  titulo: string;
  valor: string | null;
  detalle: string;
  boton: string | null;
  tono: TonoDeAviso;
}

const NOMBRES_A_LA_VISTA = 3;
const VER_CUALES = "Ver cuáles";

export const tituloDelMes = (mes: Mes): string => `${nombreMesCapitalizado(mes)} ${mes.slice(0, 4)}`;

export const textoMesAnterior = (mes: Mes): string => `← ${nombreMesCapitalizado(sumarMeses(mes, -1))}`;

export const textoMesSiguiente = (mes: Mes): string => `${nombreMesCapitalizado(sumarMeses(mes, 1))} →`;

export const textoVolverAlMes = (mes: Mes, hoy: IsoDate): string | null =>
  mes === mesDe(hoy) ? null : `Volver a ${nombreMes(mesDe(hoy))}`;

export const tituloQuedan = (mes: Mes): string => `Te queda pagar en ${nombreMes(mes)}`;

export const marcaSugeridos = (cantidad: number): string | null =>
  cantidad === 0 ? null : `≈ incluye ${cantidad} ${plural(cantidad, "monto sugerido", "montos sugeridos")}`;

export const marcaFaltanMontos = (cantidad: number): string | null =>
  cantidad === 0 ? null : `${plural(cantidad, "Falta", "Faltan")} anotar ${cantidad} ${plural(cantidad, "monto", "montos")}`;

export const textoAvance = ({ pagado, totalDelMes }: ResumenInicio): string | null =>
  totalDelMes.ARS === 0 ? null : `Ya pagaste ${formatMonto(pagado.ARS, "ARS")} de ${formatMonto(totalDelMes.ARS, "ARS")}`;

export const textoPorcentaje = (porcentaje: number): string => `${porcentaje} % pagado`;

export const textoDolares = ({ quedan }: ResumenInicio): string | null =>
  quedan.USD === 0 ? null : `Aparte, en dólares: te quedan ${formatMonto(quedan.USD, "USD")}`;

const unirConY = (partes: string[]): string =>
  partes.length <= 1 ? partes.join("") : `${partes.slice(0, -1).join(", ")} y ${partes[partes.length - 1]}`;

export const listarNombres = (vistas: VencimientoVista[], hoy: IsoDate): string => {
  const nombres = vistas.map((vista) => nombreConMes(vista, hoy));
  if (nombres.length <= NOMBRES_A_LA_VISTA) return unirConY(nombres);
  return unirConY([...nombres.slice(0, NOMBRES_A_LA_VISTA), `${nombres.length - NOMBRES_A_LA_VISTA} más`]);
};

const cantidadDeGastos = (cantidad: number): string => `${cantidad} ${plural(cantidad, "gasto", "gastos")}`;

const tranquilo = (clave: ClaveDeAviso, titulo: string, detalle: string): Aviso =>
  ({ clave, titulo, valor: null, detalle, boton: null, tono: "tranquilo" });

const montoOCantidad = (total: Totales, aproximado: boolean, vistas: VencimientoVista[]): string =>
  estaEnCero(total) ? cantidadDeGastos(vistas.length) : formatTotales(total, aproximado);

const avisoVencido = ({ vencidos, totalVencido, vencidoIncluyeSugerido }: ResumenInicio, hoy: IsoDate): Aviso => {
  if (vencidos.length === 0) return tranquilo("vencido", "Ya venció", "No tenés nada vencido");
  return {
    clave: "vencido",
    titulo: "Ya venció",
    valor: montoOCantidad(totalVencido, vencidoIncluyeSugerido, vencidos),
    detalle: listarNombres(vencidos, hoy),
    boton: VER_CUALES,
    tono: "error",
  };
};

const detalleEstaSemana = ({ estaSemana, totalEstaSemana, estaSemanaIncluyeSugerido }: ResumenInicio): string => {
  const sinMonto = estaSemana.filter(({ monto }) => monto === null).length;
  if (estaEnCero(totalEstaSemana)) return `${sinMonto} sin monto`;
  const total = formatTotales(totalEstaSemana, estaSemanaIncluyeSugerido);
  return sinMonto === 0 ? `${total} en total` : `${total} y ${sinMonto} sin monto`;
};

const avisoEstaSemana = (resumen: ResumenInicio): Aviso => {
  if (resumen.estaSemana.length === 0) return tranquilo("estaSemana", "Esta semana vencen", "Esta semana no vence nada");
  return {
    clave: "estaSemana",
    titulo: "Esta semana vencen",
    valor: cantidadDeGastos(resumen.estaSemana.length),
    detalle: detalleEstaSemana(resumen),
    boton: VER_CUALES,
    tono: "normal",
  };
};

const avisoFaltaMonto = ({ sinMonto }: ResumenInicio, hoy: IsoDate): Aviso => {
  if (sinMonto.length === 0) return tranquilo("faltaMonto", "Falta anotar", "Están todos los montos anotados");
  return {
    clave: "faltaMonto",
    titulo: "Falta anotar",
    valor: `${sinMonto.length} ${plural(sinMonto.length, "monto", "montos")}`,
    detalle: listarNombres(sinMonto, hoy),
    boton: "Anotarlos",
    tono: "sugerido",
  };
};

export const avisosDelInicio = (resumen: ResumenInicio, hoy: IsoDate): Aviso[] => {
  if (resumen.mes !== mesDe(hoy)) return [];
  return [avisoVencido(resumen, hoy), avisoEstaSemana(resumen), avisoFaltaMonto(resumen, hoy)];
};

export const tituloCalendario = (mes: Mes): string => `${nombreMesCapitalizado(mes)}, día por día`;

export const LEYENDA_CALENDARIO: { aspecto: Aspecto; texto: string }[] = [
  { aspecto: "pagado", texto: "Pagado" },
  { aspecto: "normal", texto: "Por pagar" },
  { aspecto: "sugerido", texto: "Sugerido" },
  { aspecto: "faltaMonto", texto: "Falta el monto" },
  { aspecto: "vencido", texto: "Venció" },
];

export const tituloPlataPorTipo = (mes: Mes): string => `¿En qué se va la plata de ${nombreMes(mes)}?`;

export const textoParte = ({ monto, incluyeSugerido }: ParteDeTipo): string =>
  formatTotales({ ARS: monto, USD: 0 }, incluyeSugerido);

export const textoPorcentajeParte = (porcentaje: number): string => `${porcentaje} %`;

const ANCHO_COMPLETO = 100;

export const anchoDeBarra = (monto: number, mayor: number): number => (mayor === 0 ? 0 : (monto * ANCHO_COMPLETO) / mayor);
