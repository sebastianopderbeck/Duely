import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient } from "@tanstack/react-query";
import { claveVencimiento } from "@vencimientos/shared";
import { QK_VENCIMIENTOS } from "../api/hooks.js";
import { ERROR_GUARDAR } from "../domain/textos.js";
import { anotado, vista } from "../testing/fixtures.js";
import { AHORA, METROGAS, METROGAS_DICIEMBRE, NETFLIX, NETFLIX_DICIEMBRE } from "../testing/escenarioDiciembre.js";
import { crearWrapper } from "../testing/renderWithProviders.js";
import { llamadas, pendiente, respond, stubApi } from "../testing/stubApi.js";
import { usePagar } from "./usePagar.js";

const VISTA_METROGAS = vista(METROGAS, "2026-12", "2026-12-09", { monto: 31200, anotado: METROGAS_DICIEMBRE });
const VISTA_NETFLIX = vista(NETFLIX, "2026-12", "2026-12-02", { monto: 8000, pagado: true, estado: "pagado", anotado: NETFLIX_DICIEMBRE });
const CLAVE_METROGAS = claveVencimiento(METROGAS.id, "2026-12");
const RUTA_METROGAS = "PUT /api/vencimientos/g-metrogas/2026-12";

const renderPagar = () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  client.setQueryData(QK_VENCIMIENTOS, [METROGAS_DICIEMBRE, NETFLIX_DICIEMBRE]);
  return renderHook(() => usePagar(), { wrapper: crearWrapper({ client }) });
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(AHORA);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("usePagar", () => {
  it("pinta, avisa y «Deshacer» vuelve a lo que estaba anotado", async () => {
    const fetchMock = stubApi(new Map([[RUTA_METROGAS, (body) => respond({ ...METROGAS_DICIEMBRE, ...(body as object) })]]));
    const user = userEvent.setup();
    const { result } = renderPagar();

    act(() => result.current.pagar(VISTA_METROGAS));

    expect(await screen.findByText("Listo, Metrogas quedó pagado")).toBeInTheDocument();
    expect(llamadas(fetchMock, "PUT")[0].body).toEqual({ fecha: "2026-12-09", monto: 31200, pagado: true, noSePaga: false });

    await user.click(screen.getByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(llamadas(fetchMock, "PUT")).toHaveLength(2));
    expect(llamadas(fetchMock, "PUT")[1].body).toEqual({ fecha: "2026-12-09", monto: 31200, pagado: false, noSePaga: false });
  });

  it("mientras guarda, el vencimiento está en curso y un segundo pedido no sale", async () => {
    const { respuesta, responder } = pendiente();
    const fetchMock = stubApi(new Map([[RUTA_METROGAS, () => respuesta]]));
    const { result } = renderPagar();

    act(() => {
      result.current.pagar(VISTA_METROGAS);
      result.current.pagar(VISTA_METROGAS);
    });

    expect(result.current.enCurso.has(CLAVE_METROGAS)).toBe(true);
    expect(result.current.celebrando.has(CLAVE_METROGAS)).toBe(true);
    await waitFor(() => expect(llamadas(fetchMock, "PUT")).toHaveLength(1));

    responder(respond(anotado("2026-12", 31200, { gastoId: METROGAS.id, pagado: true })));
    await waitFor(() => expect(result.current.enCurso.has(CLAVE_METROGAS)).toBe(false));
  });

  it("si falla, avisa qué hacer y deja de festejar", async () => {
    stubApi(new Map([[RUTA_METROGAS, () => respond({ error: "Error interno" }, 500)]]));
    const { result } = renderPagar();

    act(() => result.current.pagar(VISTA_METROGAS));

    expect(await screen.findByRole("alert")).toHaveTextContent(ERROR_GUARDAR);
    expect(result.current.celebrando.has(CLAVE_METROGAS)).toBe(false);
    expect(result.current.enCurso.has(CLAVE_METROGAS)).toBe(false);
  });

  it("despinta un pagado", async () => {
    const fetchMock = stubApi(new Map([["PUT /api/vencimientos/g-netflix/2026-12", (body) => respond({ ...NETFLIX_DICIEMBRE, ...(body as object) })]]));
    const { result } = renderPagar();

    act(() => result.current.despintar(VISTA_NETFLIX));

    expect(await screen.findByText("Listo, Netflix volvió a pendientes")).toBeInTheDocument();
    expect(llamadas(fetchMock, "PUT")[0].body).toEqual({ fecha: "2026-12-02", monto: 8000, pagado: false, noSePaga: false });
    expect(result.current.celebrando.size).toBe(0);
  });
});
