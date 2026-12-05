import { useUndoToast } from "../components/undo/useUndoToast.js";
import { ERROR_DESHACER } from "../domain/errores.js";

export type DeshacerCon = (accion: () => Promise<unknown>) => () => void;

export const useDeshacerCon = (): DeshacerCon => {
  const { avisarError } = useUndoToast();
  const deshacerCon: DeshacerCon = (accion) => () => {
    accion().catch(() => avisarError(ERROR_DESHACER, deshacerCon(accion)));
  };
  return deshacerCon;
};
