import {
  ORDEN_DE_GRUPOS, claveVencimiento, grupoDe, porFechaYNombre, type GrupoLoQueViene, type IsoDate, type VencimientoVista,
} from "@vencimientos/shared";

const claveDe = ({ gasto, mes }: VencimientoVista): string => claveVencimiento(gasto.id, mes);

export const conFestejados = (grupos: GrupoLoQueViene[], festejados: VencimientoVista[], hoy: IsoDate): GrupoLoQueViene[] => {
  const presentes = new Set(grupos.flatMap(({ items }) => items.map(claveDe)));
  const faltantes = festejados.filter((vista) => !presentes.has(claveDe(vista)));
  if (faltantes.length === 0) return grupos;
  return ORDEN_DE_GRUPOS
    .map((grupo) => ({
      grupo,
      items: [
        ...(grupos.find((actual) => actual.grupo === grupo)?.items ?? []),
        ...faltantes.filter(({ fecha }) => grupoDe(fecha, hoy) === grupo),
      ].sort(porFechaYNombre),
    }))
    .filter(({ items }) => items.length > 0);
};
