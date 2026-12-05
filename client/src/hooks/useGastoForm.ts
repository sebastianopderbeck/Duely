import { useRef, useState } from "react";
import type { GastoDTO, ItemListaDTO, Mes } from "@vencimientos/shared";
import { useBorrarGasto, useCrearGasto, useEditarGasto } from "../api/hooks.js";
import { useUndoToast } from "../components/undo/useUndoToast.js";
import { aGastoInput, validarGasto, valoresIniciales, type GastoFormValues } from "../domain/gastoForm.js";
import { cambiosParaDeshacer, mensajeAgregado } from "../domain/misGastos.js";
import { ERROR_GUARDAR, GUARDADO } from "../domain/textos.js";

export type ErroresDeGasto = Map<keyof GastoFormValues, string>;

export interface GastoFormArgs {
  gasto: GastoDTO | null;
  mesActual: Mes;
  tipos: ItemListaDTO[];
  medios: ItemListaDTO[];
  onClose: () => void;
}

export interface GastoForm {
  valores: GastoFormValues;
  errores: ErroresDeGasto;
  guardando: boolean;
  errorAlGuardar: string | null;
  cambiar: <K extends keyof GastoFormValues>(campo: K, valor: GastoFormValues[K]) => void;
  guardar: () => Promise<void>;
}

const sinCampo = (errores: ErroresDeGasto, campo: keyof GastoFormValues): ErroresDeGasto => {
  if (!errores.has(campo)) return errores;
  const siguientes = new Map(errores);
  siguientes.delete(campo);
  return siguientes;
};

export const useGastoForm = ({ gasto, mesActual, tipos, medios, onClose }: GastoFormArgs): GastoForm => {
  const [valores, setValores] = useState(() => valoresIniciales(gasto, mesActual, tipos, medios));
  const [errores, setErrores] = useState<ErroresDeGasto>(() => new Map());
  const [guardando, setGuardando] = useState(false);
  const [errorAlGuardar, setErrorAlGuardar] = useState<string | null>(null);
  const enviando = useRef(false);
  const crear = useCrearGasto();
  const editar = useEditarGasto();
  const borrar = useBorrarGasto();
  const { avisar, avisarError } = useUndoToast();

  const cambiar = <K extends keyof GastoFormValues>(campo: K, valor: GastoFormValues[K]) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor }));
    setErrores((actuales) => sinCampo(actuales, campo));
  };

  const deshacerCon = (accion: () => Promise<unknown>) => () => {
    accion().catch(() => avisarError(ERROR_GUARDAR));
  };

  const enviar = async () => {
    const input = aGastoInput(valores);
    if (gasto === null) {
      const creado = await crear.mutateAsync(input);
      avisar(mensajeAgregado(creado.nombre), deshacerCon(() => borrar.mutateAsync(creado.id)));
      return;
    }
    await editar.mutateAsync({ id: gasto.id, cambios: input });
    avisar(GUARDADO, deshacerCon(() => editar.mutateAsync({ id: gasto.id, cambios: cambiosParaDeshacer(gasto) })));
  };

  const guardar = async () => {
    if (enviando.current) return;
    const encontrados = validarGasto(valores);
    setErrores(encontrados);
    if (encontrados.size > 0) return;
    enviando.current = true;
    setGuardando(true);
    setErrorAlGuardar(null);
    try {
      await enviar();
      onClose();
    } catch {
      setErrorAlGuardar(ERROR_GUARDAR);
    } finally {
      enviando.current = false;
      setGuardando(false);
    }
  };

  return { valores, errores, guardando, errorAlGuardar, cambiar, guardar };
};
