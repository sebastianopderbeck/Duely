import { useCallback, useMemo, useRef, useState } from "react";
import type { UndoToastApi } from "./useUndoToast.js";

export interface Aviso {
  id: number;
  mensaje: string;
  deshacer: (() => void) | null;
  error: boolean;
}

export interface Avisos {
  aviso: Aviso | null;
  api: UndoToastApi;
  cerrar: () => void;
  deshacer: () => void;
}

export const useAvisos = (): Avisos => {
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const ultimoId = useRef(0);
  const mostrar = useCallback((mensaje: string, deshacer: (() => void) | null, error: boolean) => {
    ultimoId.current += 1;
    setAviso({ id: ultimoId.current, mensaje, deshacer, error });
  }, []);
  const api = useMemo<UndoToastApi>(() => ({
    avisar: (mensaje, deshacer) => mostrar(mensaje, deshacer ?? null, false),
    avisarError: (mensaje, deshacer) => mostrar(mensaje, deshacer ?? null, true),
  }), [mostrar]);
  const cerrar = useCallback(() => setAviso(null), []);
  const deshacer = useCallback(() => {
    aviso?.deshacer?.();
    setAviso(null);
  }, [aviso]);
  return { aviso, api, cerrar, deshacer };
};
