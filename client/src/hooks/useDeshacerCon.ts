import { useUndoToast } from "../components/undo/useUndoToast.js";
import { ERROR_GUARDAR } from "../domain/textos.js";

export const useDeshacerCon = () => {
  const { avisarError } = useUndoToast();
  return (accion: () => Promise<unknown>) => () => {
    accion().catch(() => avisarError(ERROR_GUARDAR));
  };
};
