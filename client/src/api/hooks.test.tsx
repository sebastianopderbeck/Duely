import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { QueryClient } from "@tanstack/react-query";
import type { VencimientoDTO } from "@vencimientos/shared";
import { createAppQueryClient } from "../auth/queryClient.js";
import { anotado, gasto } from "../testing/fixtures.js";
import { crearWrapper } from "../testing/renderWithProviders.js";
import { llamadas, pendiente, respond, stubApi } from "../testing/stubApi.js";
import { QK_VENCIMIENTOS, useCrearGasto, useGastos, useGuardarVencimiento } from "./hooks.js";

const NOVIEMBRE = anotado("2026-11", 48300, { gastoId: "g1", fecha: "2026-11-20" });
const PAGO = { fecha: "2026-12-20", monto: 50000, pagado: true, noSePaga: false };

const clienteConAnotados = (anotados: VencimientoDTO[]): QueryClient => {
  const client = createAppQueryClient();
  client.setQueryData(QK_VENCIMIENTOS, anotados);
  return client;
};

const anotadosEn = (client: QueryClient): VencimientoDTO[] | undefined => client.getQueryData<VencimientoDTO[]>(QK_VENCIMIENTOS);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useGuardarVencimiento", () => {
  it("cambia el cache antes de que responda el server y después usa lo que respondió", async () => {
    const { respuesta, responder } = pendiente();
    const fetchMock = stubApi(new Map([["PUT /api/vencimientos/g1/2026-12", () => respuesta]]));
    const client = clienteConAnotados([NOVIEMBRE]);
    const { result } = renderHook(() => useGuardarVencimiento(), { wrapper: crearWrapper({ client }) });

    act(() => result.current.mutate({ gastoId: "g1", mes: "2026-12", input: PAGO }));

    await waitFor(() => expect(anotadosEn(client)).toHaveLength(2));
    expect(anotadosEn(client)?.[1]).toMatchObject({ gastoId: "g1", mes: "2026-12", pagado: true, monto: 50000 });
    expect(llamadas(fetchMock, "PUT")[0].body).toEqual(PAGO);

    const guardado = anotado("2026-12", 50000, { gastoId: "g1", fecha: "2026-12-20", pagado: true, pagadoEn: "2026-12-05T15:00:01.000Z" });
    responder(respond(guardado));
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(anotadosEn(client)).toEqual([NOVIEMBRE, guardado]);
  });

  it("si el server falla, vuelve a como estaba", async () => {
    const { respuesta, responder } = pendiente();
    stubApi(new Map([["PUT /api/vencimientos/g1/2026-12", () => respuesta]]));
    const client = clienteConAnotados([NOVIEMBRE]);
    const { result } = renderHook(() => useGuardarVencimiento(), { wrapper: crearWrapper({ client }) });

    act(() => result.current.mutate({ gastoId: "g1", mes: "2026-12", input: PAGO }));
    await waitFor(() => expect(anotadosEn(client)).toHaveLength(2));

    responder(respond({ error: "Error interno" }, 500));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(anotadosEn(client)).toEqual([NOVIEMBRE]);
  });

  it("si el server falla al cambiar uno existente, recupera el anterior", async () => {
    stubApi(new Map([["PUT /api/vencimientos/g1/2026-11", () => respond({ error: "Error interno" }, 500)]]));
    const client = clienteConAnotados([NOVIEMBRE]);
    const { result } = renderHook(() => useGuardarVencimiento(), { wrapper: crearWrapper({ client }) });

    act(() => result.current.mutate({ gastoId: "g1", mes: "2026-11", input: { ...PAGO, fecha: "2026-11-20" } }));

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(anotadosEn(client)).toEqual([NOVIEMBRE]);
  });

  it("si el server responde 204, lo quita del cache", async () => {
    stubApi(new Map([["PUT /api/vencimientos/g1/2026-11", () => respond(null, 204)]]));
    const client = clienteConAnotados([NOVIEMBRE]);
    const { result } = renderHook(() => useGuardarVencimiento(), { wrapper: crearWrapper({ client }) });

    act(() => result.current.mutate({ gastoId: "g1", mes: "2026-11", input: { fecha: null, monto: null, pagado: false, noSePaga: false } }));

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(anotadosEn(client)).toEqual([]);
  });
});

describe("useCrearGasto", () => {
  it("manda el gasto y vuelve a pedir la lista que se está mostrando", async () => {
    const nuevo = gasto("g9", "Edenor");
    const guardados: ReturnType<typeof gasto>[] = [];
    const fetchMock = stubApi(new Map([
      ["POST /api/gastos", () => {
        guardados.push(nuevo);
        return respond(nuevo, 201);
      }],
      ["GET /api/gastos", () => respond(guardados)],
    ]));
    const { result } = renderHook(() => ({ gastos: useGastos(), crear: useCrearGasto() }), { wrapper: crearWrapper({}) });
    await waitFor(() => expect(result.current.gastos.data).toEqual([]));

    await act(() => result.current.crear.mutateAsync({ nombre: "Edenor", tipoId: "t", medioId: "m" }));

    expect(llamadas(fetchMock, "POST")[0].body).toEqual({ nombre: "Edenor", tipoId: "t", medioId: "m" });
    await waitFor(() => expect(result.current.gastos.data).toEqual([nuevo]));
  });
});
