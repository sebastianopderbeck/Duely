import { useLayoutEffect, useRef } from "react";
import type { Mes } from "@vencimientos/shared";

export const useScrollAlMes = (mes: Mes | null) => {
  const contenedorRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const contenedor = contenedorRef.current;
    if (!contenedor) return;
    const columna = mes === null ? null : contenedor.querySelector<HTMLElement>(`[data-mes="${mes}"]`);
    const fija = contenedor.querySelector<HTMLElement>("[data-columna-fija]");
    contenedor.scrollLeft = columna && fija ? Math.max(0, columna.offsetLeft - fija.offsetWidth - columna.offsetWidth) : 0;
  }, [mes]);
  return contenedorRef;
};
