import { diaDe, diasDelMes, fechaEnMes, mesDe, sumarDias, type IsoDate, type VencimientoVista } from "@duely/shared";

export const DIAS_DE_LA_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"] as const;

const DIAS_POR_SEMANA = DIAS_DE_LA_SEMANA.length;

export interface DiaDelCalendario {
  fecha: IsoDate;
  dia: number;
  delMes: boolean;
  pasado: boolean;
  esHoy: boolean;
  vencimientos: VencimientoVista[];
}

export interface SemanaDelCalendario {
  inicio: IsoDate;
  dias: DiaDelCalendario[];
}

const lugarEnLaSemana = (fecha: IsoDate): number => (new Date(`${fecha}T00:00:00Z`).getUTCDay() + DIAS_POR_SEMANA - 1) % DIAS_POR_SEMANA;

export const armarCalendario = (vistas: VencimientoVista[], hoy: IsoDate): SemanaDelCalendario[] => {
  const mes = mesDe(hoy);
  const primerDia = fechaEnMes(mes, 1);
  const lugarDelPrimero = lugarEnLaSemana(primerDia);
  const primerLunes = sumarDias(primerDia, -lugarDelPrimero);
  const cantidadDeSemanas = Math.ceil((lugarDelPrimero + diasDelMes(mes)) / DIAS_POR_SEMANA);
  const armarDia = (fecha: IsoDate): DiaDelCalendario => {
    const delMes = mesDe(fecha) === mes;
    return {
      fecha,
      dia: diaDe(fecha),
      delMes,
      pasado: fecha < hoy,
      esHoy: fecha === hoy,
      vencimientos: delMes ? vistas.filter((vista) => vista.fecha === fecha) : [],
    };
  };
  return Array.from({ length: cantidadDeSemanas }, (_, semana) => {
    const inicio = sumarDias(primerLunes, semana * DIAS_POR_SEMANA);
    return { inicio, dias: Array.from({ length: DIAS_POR_SEMANA }, (__, posicion) => armarDia(sumarDias(inicio, posicion))) };
  });
};

export const etiquetaDelDia = ({ dia, esHoy }: DiaDelCalendario): string => (esHoy ? `${dia} · hoy` : `${dia}`);
