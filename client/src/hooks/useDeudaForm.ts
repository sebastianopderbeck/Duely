import type { DeudaDTO } from "@duely/shared";
import { useBorrarDeuda, useCrearDeuda, useEditarDeuda } from "../api/hooks.js";
import { useUndoToast } from "../components/undo/useUndoToast.js";
import { aDeudaInput, validarDeuda, valoresDeDeuda, type DeudaFormValues, type ErroresDeDeuda } from "../domain/deudaForm.js";
import { mensajeCambioGuardado, mensajeDeudaAgregada } from "../domain/deudas.js";
import { useCamposDeFormulario } from "./useCamposDeFormulario.js";
import { useDeshacerCon } from "./useDeshacerCon.js";
import { useEnvioDelFormulario } from "./useEnvioDelFormulario.js";

export interface DeudaFormArgs {
  deuda: DeudaDTO | null;
  onClose: () => void;
}

export interface DeudaForm {
  valores: DeudaFormValues;
  errores: ErroresDeDeuda;
  guardando: boolean;
  errorAlGuardar: string | null;
  puedeCambiarMoneda: boolean;
  cambiar: <K extends keyof DeudaFormValues>(campo: K, valor: DeudaFormValues[K]) => void;
  guardar: () => Promise<void>;
}

export const useDeudaForm = ({ deuda, onClose }: DeudaFormArgs): DeudaForm => {
  const { valores, errores, setErrores, cambiar } = useCamposDeFormulario(() => valoresDeDeuda(deuda));
  const { guardando, errorAlGuardar, enviar } = useEnvioDelFormulario(onClose);
  const crear = useCrearDeuda();
  const editar = useEditarDeuda();
  const borrar = useBorrarDeuda();
  const { avisar } = useUndoToast();
  const deshacerCon = useDeshacerCon();

  const guardarDeuda = async () => {
    const input = aDeudaInput(valores);
    if (deuda === null) {
      const creada = await crear.mutateAsync(input);
      avisar(mensajeDeudaAgregada(creada.persona), deshacerCon(() => borrar.mutateAsync(creada.id)));
      return;
    }
    const editada = await editar.mutateAsync({ id: deuda.id, cambios: input });
    const anterior = { persona: deuda.persona, moneda: deuda.moneda, total: deuda.total };
    avisar(mensajeCambioGuardado(deuda, editada), deshacerCon(() => editar.mutateAsync({ id: deuda.id, cambios: anterior })));
  };

  const guardar = async () => {
    const encontrados = validarDeuda(valores);
    setErrores(encontrados);
    if (encontrados.size > 0) return;
    await enviar(guardarDeuda);
  };

  return { valores, errores, guardando, errorAlGuardar, puedeCambiarMoneda: (deuda?.pagos.length ?? 0) === 0, cambiar, guardar };
};
