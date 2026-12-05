import { useCallback, useMemo } from "react";
import {
  agruparLoQueViene, armarPlanilla, armarVencimientos, cumpleFiltros, hoyEnArgentina, rangoLoQueViene, resumirInicio,
  resumirMes, type Filtros, type GastoDTO, type GrupoLoQueViene, type IsoDate, type ItemListaDTO, type Planilla,
  type ResumenDelMes, type ResumenInicio, type VencimientoDTO, type VencimientoVista,
} from "@duely/shared";
import { useAnotados, useGastos, useMedios, useTipos } from "../api/hooks.js";

export interface LoQueViene {
  grupos: GrupoLoQueViene[];
  resumen: ResumenDelMes;
}

export interface Vistas {
  isLoading: boolean;
  isError: boolean;
  hoy: IsoDate;
  tipos: ItemListaDTO[];
  medios: ItemListaDTO[];
  gastos: GastoDTO[];
  sinGastos: boolean;
  loQueViene: LoQueViene;
  inicio: ResumenInicio;
  planillaDe: (anio: number) => Planilla;
}

const SIN_DATOS: never[] = [];

const armarVistasHastaElHorizonte = (gastos: GastoDTO[], anotados: VencimientoDTO[], hoy: IsoDate): VencimientoVista[] => {
  const { desde, hasta } = rangoLoQueViene(gastos, hoy);
  return armarVencimientos({ gastos, anotados, desde, hasta, hoy });
};

const armarLoQueViene = (vistas: VencimientoVista[], hoy: IsoDate): LoQueViene =>
  ({ grupos: agruparLoQueViene(vistas, hoy), resumen: resumirMes(vistas, hoy) });

export const useVistas = (filtros: Filtros): Vistas => {
  const tipos = useTipos();
  const medios = useMedios();
  const gastos = useGastos();
  const anotados = useAnotados();
  const hoy = hoyEnArgentina(new Date());
  const consultas = [tipos, medios, gastos, anotados];
  const todosLosGastos = gastos.data ?? SIN_DATOS;
  const listaDeAnotados = anotados.data ?? SIN_DATOS;
  const listaDeMedios = medios.data ?? SIN_DATOS;
  const listaDeTipos = tipos.data ?? SIN_DATOS;
  const filtrados = useMemo(() => todosLosGastos.filter((gasto) => cumpleFiltros(gasto, filtros)), [todosLosGastos, filtros]);
  const vistas = useMemo(() => armarVistasHastaElHorizonte(filtrados, listaDeAnotados, hoy), [filtrados, listaDeAnotados, hoy]);
  const loQueViene = useMemo(() => armarLoQueViene(vistas, hoy), [vistas, hoy]);
  const inicio = useMemo(() => resumirInicio(vistas, listaDeTipos, hoy), [vistas, listaDeTipos, hoy]);
  const planillaDe = useCallback((anio: number): Planilla => {
    const vistas = armarVencimientos({ gastos: filtrados, anotados: listaDeAnotados, desde: `${anio}-01`, hasta: `${anio}-12`, hoy });
    return armarPlanilla({ anio, gastos: filtrados, medios: listaDeMedios, vistas });
  }, [filtrados, listaDeAnotados, listaDeMedios, hoy]);
  return {
    isLoading: consultas.some(({ isPending }) => isPending),
    isError: consultas.some(({ isError }) => isError),
    hoy,
    tipos: listaDeTipos,
    medios: listaDeMedios,
    gastos: todosLosGastos,
    sinGastos: todosLosGastos.length === 0,
    loQueViene,
    inicio,
    planillaDe,
  };
};
