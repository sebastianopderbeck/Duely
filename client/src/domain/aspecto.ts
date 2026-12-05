import type { Estado, VencimientoVista } from "@vencimientos/shared";

export const ASPECTOS = ["normal", "vencido", "sugerido", "faltaMonto", "pagado", "noSePaga", "todaviaNo"] as const;

export type Aspecto = (typeof ASPECTOS)[number];

const ASPECTO_POR_ESTADO = new Map<Estado, Aspecto>([
  ["anotado", "normal"],
  ["sugerido", "sugerido"],
  ["faltaMonto", "faltaMonto"],
  ["todaviaNo", "todaviaNo"],
  ["pagado", "pagado"],
  ["noSePaga", "noSePaga"],
]);

export const aspectoDe = ({ estado, vencido }: VencimientoVista): Aspecto =>
  vencido ? "vencido" : ASPECTO_POR_ESTADO.get(estado) ?? "normal";
