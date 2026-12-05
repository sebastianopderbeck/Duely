import { useRef } from "react";

export type SinRepetir = (clave: string, accion: () => Promise<void>) => void;

export const useSinRepetir = (): SinRepetir => {
  const enCurso = useRef(new Set<string>());
  return (clave, accion) => {
    if (enCurso.current.has(clave)) return;
    enCurso.current.add(clave);
    void accion().finally(() => enCurso.current.delete(clave));
  };
};
