import type { GastoDTO, ItemListaDTO } from "../dtos.js";

export interface Filtros {
  tipoId: string | null;
  medioId: string | null;
}

export const SIN_FILTROS: Filtros = { tipoId: null, medioId: null };

export const cumpleFiltros = ({ tipoId, medioId }: GastoDTO, filtros: Filtros): boolean =>
  (filtros.tipoId === null || filtros.tipoId === tipoId) && (filtros.medioId === null || filtros.medioId === medioId);

export const hayFiltros = ({ tipoId, medioId }: Filtros): boolean => tipoId !== null || medioId !== null;

const nombreDe = (id: string | null, items: ItemListaDTO[]): string | null =>
  items.find((item) => item.id === id)?.nombre ?? null;

export const describirFiltros = (filtros: Filtros, tipos: ItemListaDTO[], medios: ItemListaDTO[]): string | null => {
  const tipo = nombreDe(filtros.tipoId, tipos);
  const medio = nombreDe(filtros.medioId, medios);
  if (tipo !== null && medio !== null) return `Mostrando solo ${tipo} que se pagan con ${medio}`;
  if (tipo !== null) return `Mostrando solo ${tipo}`;
  if (medio !== null) return `Mostrando solo lo que se paga con ${medio}`;
  return null;
};
