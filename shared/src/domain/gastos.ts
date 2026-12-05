import type { GastoDTO, ItemListaDTO } from "../dtos.js";
import type { Mes } from "./mes.js";

export interface GrupoDeGastos {
  tipo: ItemListaDTO;
  gastos: GastoDTO[];
}

export const estaDeBaja = ({ hasta }: GastoDTO, mesActual: Mes): boolean => hasta !== null && hasta <= mesActual;

const porNombre = (a: GastoDTO, b: GastoDTO): number => a.nombre.localeCompare(b.nombre, "es");

export const separarGastos = (
  gastos: GastoDTO[], tipos: ItemListaDTO[], mesActual: Mes,
): { activos: GrupoDeGastos[]; deBaja: GastoDTO[] } => {
  const activos = gastos.filter((gasto) => !estaDeBaja(gasto, mesActual));
  return {
    activos: [...tipos]
      .sort((a, b) => a.orden - b.orden)
      .map((tipo) => ({ tipo, gastos: activos.filter(({ tipoId }) => tipoId === tipo.id).sort(porNombre) }))
      .filter((grupo) => grupo.gastos.length > 0),
    deBaja: gastos.filter((gasto) => estaDeBaja(gasto, mesActual)).sort(porNombre),
  };
};
