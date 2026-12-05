import { useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { ItemListaDTO } from "@vencimientos/shared";
import { useListaMutations, type KindLista } from "../api/hooks.js";
import { useUndoToast } from "../components/undo/useUndoToast.js";
import { insertarEn, mensajeDeErrorAlQuitar, mensajeQuitado, moverItem, ordenarSegun, type Direccion } from "../domain/listas.js";
import { mensajeAgregado } from "../domain/misGastos.js";
import { ERROR_GUARDAR, GUARDADO } from "../domain/textos.js";

export interface AccionesDeLista {
  mover: (item: ItemListaDTO, direccion: Direccion) => void;
  renombrar: (item: ItemListaDTO, nombre: string) => Promise<boolean>;
  quitar: (item: ItemListaDTO) => void;
  agregar: (nombre: string) => Promise<boolean>;
}

const idsDe = (items: ItemListaDTO[]): string[] => items.map(({ id }) => id);

export const useListaEditable = (kind: KindLista, items: ItemListaDTO[]): AccionesDeLista => {
  const queryClient = useQueryClient();
  const mutaciones = useListaMutations(kind);
  const { avisar, avisarError } = useUndoToast();
  const quitando = useRef(new Set<string>());
  const clave = [kind];

  const deshacerCon = (accion: () => Promise<unknown>) => () => {
    accion().catch(() => avisarError(ERROR_GUARDAR));
  };

  const intentar = async (accion: () => Promise<void>): Promise<boolean> => {
    try {
      await accion();
      return true;
    } catch {
      avisarError(ERROR_GUARDAR);
      return false;
    }
  };

  const mover = (item: ItemListaDTO, direccion: Direccion) => {
    const ids = moverItem(idsDe(items), item.id, direccion);
    void queryClient.cancelQueries({ queryKey: clave });
    queryClient.setQueryData<ItemListaDTO[]>(clave, (actuales = items) => ordenarSegun(actuales, ids));
    mutaciones.ordenar.mutateAsync(ids).catch(() => {
      void queryClient.invalidateQueries({ queryKey: clave });
      avisarError(ERROR_GUARDAR);
    });
  };

  const renombrar = (item: ItemListaDTO, nombre: string) =>
    intentar(async () => {
      await mutaciones.renombrar.mutateAsync({ id: item.id, nombre });
      avisar(GUARDADO, deshacerCon(() => mutaciones.renombrar.mutateAsync({ id: item.id, nombre: item.nombre })));
    });

  const volverAPoner = async (item: ItemListaDTO, indice: number) => {
    const nuevo = await mutaciones.crear.mutateAsync(item.nombre);
    const resto = idsDe(queryClient.getQueryData<ItemListaDTO[]>(clave) ?? items).filter((id) => id !== item.id && id !== nuevo.id);
    await mutaciones.ordenar.mutateAsync(insertarEn(resto, nuevo.id, indice));
  };

  const quitar = (item: ItemListaDTO) => {
    if (quitando.current.has(item.id)) return;
    quitando.current.add(item.id);
    const indice = items.findIndex(({ id }) => id === item.id);
    mutaciones.quitar.mutateAsync(item.id)
      .then(() => avisar(mensajeQuitado(item.nombre), deshacerCon(() => volverAPoner(item, indice))))
      .catch((error: unknown) => avisarError(mensajeDeErrorAlQuitar(error)))
      .finally(() => quitando.current.delete(item.id));
  };

  const agregar = (nombre: string) =>
    intentar(async () => {
      const nuevo = await mutaciones.crear.mutateAsync(nombre);
      avisar(mensajeAgregado(nuevo.nombre), deshacerCon(() => mutaciones.quitar.mutateAsync(nuevo.id)));
    });

  return { mover, renombrar, quitar, agregar };
};
