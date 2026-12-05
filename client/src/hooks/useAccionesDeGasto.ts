import { useRef } from "react";
import type { GastoDTO, Mes } from "@vencimientos/shared";
import { useBorrarGasto, useEditarGasto, useRestaurarGasto } from "../api/hooks.js";
import { useUndoToast } from "../components/undo/useUndoToast.js";
import { formaDeBaja, mensajeBorrado, mensajeDeBaja, mensajeVuelve } from "../domain/misGastos.js";
import { ERROR_GUARDAR } from "../domain/textos.js";

export interface AccionesDeGasto {
  darDeBaja: (gasto: GastoDTO) => void;
  volverAPagar: (gasto: GastoDTO) => void;
  borrar: (gasto: GastoDTO) => void;
}

export const useAccionesDeGasto = (mesActual: Mes): AccionesDeGasto => {
  const editar = useEditarGasto();
  const borrarGasto = useBorrarGasto();
  const restaurar = useRestaurarGasto();
  const { avisar, avisarError } = useUndoToast();
  const enCurso = useRef(new Set<string>());

  const ejecutar = (gasto: GastoDTO, accion: () => Promise<unknown>, mensaje: string, deshacer: () => Promise<unknown>) => {
    if (enCurso.current.has(gasto.id)) return;
    enCurso.current.add(gasto.id);
    accion()
      .then(() => avisar(mensaje, () => {
        deshacer().catch(() => avisarError(ERROR_GUARDAR));
      }))
      .catch(() => avisarError(ERROR_GUARDAR))
      .finally(() => enCurso.current.delete(gasto.id));
  };

  const cambiarHasta = (gasto: GastoDTO, hasta: Mes | null, mensaje: string) =>
    ejecutar(
      gasto,
      () => editar.mutateAsync({ id: gasto.id, cambios: { hasta } }),
      mensaje,
      () => editar.mutateAsync({ id: gasto.id, cambios: { hasta: gasto.hasta } }),
    );

  const borrar = (gasto: GastoDTO) =>
    ejecutar(gasto, () => borrarGasto.mutateAsync(gasto.id), mensajeBorrado(gasto.nombre), () => restaurar.mutateAsync(gasto.id));

  const darDeBaja = (gasto: GastoDTO) =>
    formaDeBaja(gasto, mesActual) === "borrar" ? borrar(gasto) : cambiarHasta(gasto, mesActual, mensajeDeBaja(gasto.nombre));

  const volverAPagar = (gasto: GastoDTO) => cambiarHasta(gasto, null, mensajeVuelve(gasto.nombre));

  return { darDeBaja, volverAPagar, borrar };
};
