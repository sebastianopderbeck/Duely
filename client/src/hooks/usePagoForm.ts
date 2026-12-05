import { pagoNuevo, type DeudaDTO, type IsoDate, type PagoDTO } from "@duely/shared";
import { useAnotarPago, useBorrarPago, useCambiarPago } from "../api/hooks.js";
import { useUndoToast } from "../components/undo/useUndoToast.js";
import { mensajeCambioGuardado, mensajePagoAnotado } from "../domain/deudas.js";
import { aPagoInput, inputDelPago, validarPago, valoresDePago, type ErroresDePago, type PagoFormValues } from "../domain/pagoForm.js";
import { useCamposDeFormulario } from "./useCamposDeFormulario.js";
import { useDeshacerCon } from "./useDeshacerCon.js";
import { useEnvioDelFormulario } from "./useEnvioDelFormulario.js";

export interface PagoFormArgs {
  deuda: DeudaDTO;
  pago: PagoDTO | null;
  hoy: IsoDate;
  onClose: () => void;
}

export interface PagoForm {
  valores: PagoFormValues;
  errores: ErroresDePago;
  guardando: boolean;
  errorAlGuardar: string | null;
  cambiar: <K extends keyof PagoFormValues>(campo: K, valor: PagoFormValues[K]) => void;
  guardar: () => Promise<void>;
}

export const usePagoForm = ({ deuda, pago, hoy, onClose }: PagoFormArgs): PagoForm => {
  const { valores, errores, setErrores, cambiar } = useCamposDeFormulario(() => valoresDePago(pago, hoy));
  const { guardando, errorAlGuardar, enviar } = useEnvioDelFormulario(onClose);
  const anotar = useAnotarPago();
  const cambiarPago = useCambiarPago();
  const borrarPago = useBorrarPago();
  const { avisar } = useUndoToast();
  const deshacerCon = useDeshacerCon();

  const guardarPago = async () => {
    const input = aPagoInput(valores, deuda.moneda);
    if (pago === null) {
      const despues = await anotar.mutateAsync({ deudaId: deuda.id, input });
      const nuevo = pagoNuevo(deuda, despues);
      const deshacer = nuevo === null ? undefined : deshacerCon(() => borrarPago.mutateAsync({ deudaId: deuda.id, pagoId: nuevo.id }));
      avisar(mensajePagoAnotado(deuda, despues), deshacer);
      return;
    }
    const corregida = await cambiarPago.mutateAsync({ deudaId: deuda.id, pagoId: pago.id, input });
    avisar(mensajeCambioGuardado(deuda, corregida), deshacerCon(() => cambiarPago.mutateAsync({ deudaId: deuda.id, pagoId: pago.id, input: inputDelPago(pago) })));
  };

  const guardar = async () => {
    const encontrados = validarPago(valores, deuda.moneda);
    setErrores(encontrados);
    if (encontrados.size > 0) return;
    await enviar(guardarPago);
  };

  return { valores, errores, guardando, errorAlGuardar, cambiar, guardar };
};
