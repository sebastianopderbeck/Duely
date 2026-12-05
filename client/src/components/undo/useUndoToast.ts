import { createContext, useContext } from "react";

export interface UndoToastApi {
  avisar: (mensaje: string, deshacer?: () => void) => void;
  avisarError: (mensaje: string, deshacer?: () => void) => void;
}

export const UndoToastContext = createContext<UndoToastApi | null>(null);

export const useUndoToast = (): UndoToastApi => {
  const api = useContext(UndoToastContext);
  if (!api) throw new Error("useUndoToast se usa dentro de UndoToastProvider");
  return api;
};
