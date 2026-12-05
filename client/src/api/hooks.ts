import { useMutation, useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import type {
  DeudaCreateInput, DeudaDTO, DeudaUpdateInput, GastoCreateInput, GastoDTO, GastoUpdateInput, ItemListaDTO, Mes, PagoInput, VencimientoDTO,
  VencimientoInput,
} from "@vencimientos/shared";
import { anotadoOptimista, buscarAnotado, reemplazarAnotado } from "../domain/anotados.js";
import { apiFetch } from "./client.js";

export const QK_TIPOS = ["tipos"] as const;
export const QK_MEDIOS = ["medios"] as const;
export const QK_GASTOS = ["gastos"] as const;
export const QK_VENCIMIENTOS = ["vencimientos"] as const;
export const QK_DEUDAS = ["deudas"] as const;

export type KindLista = "tipos" | "medios";

export interface GuardarVencimientoArgs {
  gastoId: string;
  mes: Mes;
  input: VencimientoInput;
}

export interface EditarGastoArgs {
  id: string;
  cambios: GastoUpdateInput;
}

export interface RenombrarArgs {
  id: string;
  nombre: string;
}

export interface EditarDeudaArgs {
  id: string;
  cambios: DeudaUpdateInput;
}

export interface AnotarPagoArgs {
  deudaId: string;
  input: PagoInput;
}

export interface CambiarPagoArgs {
  deudaId: string;
  pagoId: string;
  input: PagoInput;
}

export interface BorrarPagoArgs {
  deudaId: string;
  pagoId: string;
}

interface ContextoGuardar {
  previo: VencimientoDTO | null;
}

const enviar = (method: string, body?: unknown): RequestInit =>
  body === undefined ? { method } : { method, body: JSON.stringify(body) };

export const useTipos = () => useQuery({ queryKey: QK_TIPOS, queryFn: () => apiFetch<ItemListaDTO[]>("/tipos") });
export const useMedios = () => useQuery({ queryKey: QK_MEDIOS, queryFn: () => apiFetch<ItemListaDTO[]>("/medios") });
export const useGastos = () => useQuery({ queryKey: QK_GASTOS, queryFn: () => apiFetch<GastoDTO[]>("/gastos") });
export const useAnotados = () => useQuery({ queryKey: QK_VENCIMIENTOS, queryFn: () => apiFetch<VencimientoDTO[]>("/vencimientos") });

export const useGuardarVencimiento = () => {
  const queryClient = useQueryClient();
  const cambiarAnotado = (gastoId: string, mes: Mes, nuevo: VencimientoDTO | null) =>
    queryClient.setQueryData<VencimientoDTO[]>(QK_VENCIMIENTOS, (actuales = []) => reemplazarAnotado(actuales, gastoId, mes, nuevo));
  return useMutation<VencimientoDTO | undefined, Error, GuardarVencimientoArgs, ContextoGuardar>({
    mutationFn: ({ gastoId, mes, input }) => apiFetch<VencimientoDTO | undefined>(`/vencimientos/${gastoId}/${mes}`, enviar("PUT", input)),
    onMutate: async ({ gastoId, mes, input }) => {
      await queryClient.cancelQueries({ queryKey: QK_VENCIMIENTOS });
      const previo = buscarAnotado(queryClient.getQueryData<VencimientoDTO[]>(QK_VENCIMIENTOS) ?? [], gastoId, mes);
      cambiarAnotado(gastoId, mes, anotadoOptimista(gastoId, mes, input, previo, new Date()));
      return { previo };
    },
    onError: (_error, { gastoId, mes }, contexto) => cambiarAnotado(gastoId, mes, contexto?.previo ?? null),
    onSuccess: (guardado, { gastoId, mes }) => cambiarAnotado(gastoId, mes, guardado ?? null),
  });
};

const useInvalidar = (...keys: QueryKey[]) => {
  const queryClient = useQueryClient();
  return () => Promise.all(keys.map((queryKey) => queryClient.invalidateQueries({ queryKey }))).then(() => undefined);
};

export const useCrearGasto = () => {
  const invalidar = useInvalidar(QK_GASTOS);
  return useMutation({
    mutationFn: (input: GastoCreateInput) => apiFetch<GastoDTO>("/gastos", enviar("POST", input)),
    onSuccess: invalidar,
  });
};

export const useEditarGasto = () => {
  const invalidar = useInvalidar(QK_GASTOS);
  return useMutation({
    mutationFn: ({ id, cambios }: EditarGastoArgs) => apiFetch<GastoDTO>(`/gastos/${id}`, enviar("PATCH", cambios)),
    onSuccess: invalidar,
  });
};

export const useBorrarGasto = () => {
  const invalidar = useInvalidar(QK_GASTOS, QK_VENCIMIENTOS);
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/gastos/${id}`, enviar("DELETE")),
    onSuccess: invalidar,
  });
};

export const useRestaurarGasto = () => {
  const invalidar = useInvalidar(QK_GASTOS, QK_VENCIMIENTOS);
  return useMutation({
    mutationFn: (id: string) => apiFetch<GastoDTO>(`/gastos/${id}/restaurar`, enviar("POST")),
    onSuccess: invalidar,
  });
};

export const useListaMutations = (kind: KindLista) => {
  const invalidar = useInvalidar([kind]);
  const crear = useMutation({
    mutationFn: (nombre: string) => apiFetch<ItemListaDTO>(`/${kind}`, enviar("POST", { nombre })),
    onSuccess: invalidar,
  });
  const renombrar = useMutation({
    mutationFn: ({ id, nombre }: RenombrarArgs) => apiFetch<ItemListaDTO>(`/${kind}/${id}`, enviar("PATCH", { nombre })),
    onSuccess: invalidar,
  });
  const ordenar = useMutation({
    mutationFn: (ids: string[]) => apiFetch<ItemListaDTO[]>(`/${kind}/orden`, enviar("PUT", { ids })),
    onSuccess: invalidar,
  });
  const quitar = useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/${kind}/${id}`, enviar("DELETE")),
    onSuccess: invalidar,
  });
  return { crear, renombrar, ordenar, quitar };
};

export const useDeudas = () => useQuery({ queryKey: QK_DEUDAS, queryFn: () => apiFetch<DeudaDTO[]>("/deudas") });

export const useCrearDeuda = () => {
  const invalidar = useInvalidar(QK_DEUDAS);
  return useMutation({
    mutationFn: (input: DeudaCreateInput) => apiFetch<DeudaDTO>("/deudas", enviar("POST", input)),
    onSuccess: invalidar,
  });
};

export const useEditarDeuda = () => {
  const invalidar = useInvalidar(QK_DEUDAS);
  return useMutation({
    mutationFn: ({ id, cambios }: EditarDeudaArgs) => apiFetch<DeudaDTO>(`/deudas/${id}`, enviar("PATCH", cambios)),
    onSuccess: invalidar,
  });
};

export const useBorrarDeuda = () => {
  const invalidar = useInvalidar(QK_DEUDAS);
  return useMutation({
    mutationFn: (id: string) => apiFetch<void>(`/deudas/${id}`, enviar("DELETE")),
    onSuccess: invalidar,
  });
};

export const useRestaurarDeuda = () => {
  const invalidar = useInvalidar(QK_DEUDAS);
  return useMutation({
    mutationFn: (id: string) => apiFetch<DeudaDTO>(`/deudas/${id}/restaurar`, enviar("POST")),
    onSuccess: invalidar,
  });
};

export const useAnotarPago = () => {
  const invalidar = useInvalidar(QK_DEUDAS);
  return useMutation({
    mutationFn: ({ deudaId, input }: AnotarPagoArgs) => apiFetch<DeudaDTO>(`/deudas/${deudaId}/pagos`, enviar("POST", input)),
    onSuccess: invalidar,
  });
};

export const useCambiarPago = () => {
  const invalidar = useInvalidar(QK_DEUDAS);
  return useMutation({
    mutationFn: ({ deudaId, pagoId, input }: CambiarPagoArgs) => apiFetch<DeudaDTO>(`/deudas/${deudaId}/pagos/${pagoId}`, enviar("PUT", input)),
    onSuccess: invalidar,
  });
};

export const useBorrarPago = () => {
  const invalidar = useInvalidar(QK_DEUDAS);
  return useMutation({
    mutationFn: ({ deudaId, pagoId }: BorrarPagoArgs) => apiFetch<DeudaDTO>(`/deudas/${deudaId}/pagos/${pagoId}`, enviar("DELETE")),
    onSuccess: invalidar,
  });
};
