import { useNavigate } from "react-router-dom";
import type { DeudaDTO, IsoDate, PagoDTO } from "@duely/shared";
import { useAnotarPago, useBorrarDeuda, useBorrarPago, useRestaurarDeuda } from "../api/hooks.js";
import { useUndoToast } from "../components/undo/useUndoToast.js";
import { RUTA_DEUDAS, mensajeDeudaBorrada, mensajePagoBorrado } from "../domain/deudas.js";
import { inputDelPago } from "../domain/pagoForm.js";
import { ERROR_GUARDAR } from "../domain/textos.js";
import { useDeshacerCon } from "./useDeshacerCon.js";
import { useSinRepetir } from "./useSinRepetir.js";

export interface AccionesDeDeuda {
  borrarPago: (deuda: DeudaDTO, pago: PagoDTO) => void;
  borrarDeuda: (deuda: DeudaDTO) => void;
}

export const useAccionesDeDeuda = (hoy: IsoDate): AccionesDeDeuda => {
  const borrarPagoMutation = useBorrarPago();
  const anotar = useAnotarPago();
  const borrarDeudaMutation = useBorrarDeuda();
  const restaurar = useRestaurarDeuda();
  const navigate = useNavigate();
  const { avisar, avisarError } = useUndoToast();
  const deshacerCon = useDeshacerCon();
  const sinRepetir = useSinRepetir();

  const borrarPago = (deuda: DeudaDTO, pago: PagoDTO) =>
    sinRepetir(pago.id, () =>
      borrarPagoMutation
        .mutateAsync({ deudaId: deuda.id, pagoId: pago.id })
        .then(() => avisar(mensajePagoBorrado(pago, hoy), deshacerCon(() => anotar.mutateAsync({ deudaId: deuda.id, input: inputDelPago(pago) }))))
        .catch(() => avisarError(ERROR_GUARDAR)),
    );

  const borrarDeuda = (deuda: DeudaDTO) =>
    sinRepetir(deuda.id, () =>
      borrarDeudaMutation
        .mutateAsync(deuda.id)
        .then(() => {
          navigate(RUTA_DEUDAS, { replace: true });
          avisar(mensajeDeudaBorrada(deuda.persona), deshacerCon(() => restaurar.mutateAsync(deuda.id)));
        })
        .catch(() => avisarError(ERROR_GUARDAR)),
    );

  return { borrarPago, borrarDeuda };
};
