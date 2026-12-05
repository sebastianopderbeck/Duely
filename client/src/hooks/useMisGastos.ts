import { useMemo } from "react";
import { hoyEnArgentina, mesDe, separarGastos, type GastoDTO, type ItemListaDTO, type GrupoDeGastos, type Mes } from "@vencimientos/shared";
import { useGastos, useMedios, useTipos } from "../api/hooks.js";

export interface MisGastos {
  isLoading: boolean;
  isError: boolean;
  mesActual: Mes;
  tipos: ItemListaDTO[];
  medios: ItemListaDTO[];
  activos: GrupoDeGastos[];
  deBaja: GastoDTO[];
  sinGastos: boolean;
}

const SIN_DATOS: never[] = [];

export const useMisGastos = (): MisGastos => {
  const tipos = useTipos();
  const medios = useMedios();
  const gastos = useGastos();
  const mesActual = mesDe(hoyEnArgentina(new Date()));
  const consultas = [tipos, medios, gastos];
  const listaDeTipos = tipos.data ?? SIN_DATOS;
  const listaDeGastos = gastos.data ?? SIN_DATOS;
  const { activos, deBaja } = useMemo(() => separarGastos(listaDeGastos, listaDeTipos, mesActual), [listaDeGastos, listaDeTipos, mesActual]);
  return {
    isLoading: consultas.some(({ isPending }) => isPending),
    isError: consultas.some(({ isError }) => isError),
    mesActual,
    tipos: listaDeTipos,
    medios: medios.data ?? SIN_DATOS,
    activos,
    deBaja,
    sinGastos: listaDeGastos.length === 0,
  };
};
