import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { DeudaDTO } from "@vencimientos/shared";
import { ERROR_GUARDAR } from "../domain/textos.js";
import { DEUDAS, JUAN, MARTA, pago } from "../testing/deudas.js";
import { renderWithProviders } from "../testing/renderWithProviders.js";
import { llamadas, respond, stubApi, type Handler } from "../testing/stubApi.js";
import { DeudasPage } from "./DeudasPage.js";

const AHORA = new Date("2026-12-05T15:00:00Z");

const renderDeudas = async (deudas: DeudaDTO[] = DEUDAS, extra: [string, Handler][] = []) => {
  const fetchMock = stubApi(new Map<string, Handler>([["GET /api/deudas", () => respond(deudas)], ...extra]));
  renderWithProviders(<DeudasPage />, { route: "/deudas" });
  await screen.findByRole("heading", { level: 1, name: "Deudas", hidden: true });
  return fetchMock;
};

const tarjeta = (persona: string): HTMLElement => screen.getByRole("listitem", { name: persona });

const abrirPagoDe = async (persona: string): Promise<HTMLElement> => {
  await screen.findByRole("listitem", { name: persona });
  await userEvent.setup().click(within(tarjeta(persona)).getByRole("button", { name: "Anotar un pago" }));
  return screen.findByRole("dialog", { name: `Pago de ${persona}` });
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(AHORA);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("DeudasPage", () => {
  it("dice cuánto te deben en total y, por persona, lo pagado y lo que falta", async () => {
    await renderDeudas();
    expect(await screen.findByText("Te deben $ 200.000 y US$ 8.500 en total.")).toBeInTheDocument();
    const juan = tarjeta("Juan");
    expect(juan).toHaveTextContent("Te debe US$ 10.000");
    expect(juan).toHaveTextContent("Ya te pagó US$ 1.500 (15 %)");
    expect(juan).toHaveTextContent("Falta US$ 8.500");
    expect(within(juan).getByRole("progressbar", { name: "Juan ya te pagó el 15 %" })).toHaveAttribute("aria-valuenow", "15");
    expect(within(juan).getByRole("link", { name: "Ver los pagos" })).toHaveAttribute("href", "/deudas/d-juan");
    expect(tarjeta("Marta")).toHaveTextContent("Falta $ 200.000");
  });

  it("las que terminaron de pagar empiezan cerradas", async () => {
    await renderDeudas();
    expect(screen.queryByRole("listitem", { name: "Pedro" })).not.toBeInTheDocument();
    const boton = screen.getByRole("button", { name: "Ya terminaron de pagarte (1)" });
    expect(boton).toHaveAttribute("aria-expanded", "false");
    await userEvent.setup().click(boton);
    expect(await screen.findByRole("listitem", { name: "Pedro" })).toHaveTextContent("¡Ya te pagó todo!");
  });

  it("agregar una deuda la manda y avisa", async () => {
    const nueva: DeudaDTO = { id: "d-ana", persona: "Ana", moneda: "ARS", total: 250000, pagos: [] };
    const fetchMock = await renderDeudas(DEUDAS, [["POST /api/deudas", () => respond(nueva, 201)]]);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Agregar una deuda" }));
    const dialogo = await screen.findByRole("dialog", { name: "Agregar una deuda" });
    expect(within(dialogo).getByLabelText("¿Quién te debe?")).toHaveFocus();
    await user.type(within(dialogo).getByLabelText("¿Quién te debe?"), "Ana");
    await user.click(within(within(dialogo).getByRole("group", { name: "¿En qué moneda es la deuda?" })).getByRole("button", { name: "Pesos" }));
    await user.type(within(dialogo).getByLabelText("¿Cuánto te debe en total?"), "250.000");
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("Listo, anotaste la deuda de Ana")).toBeInTheDocument();
    expect(llamadas(fetchMock, "POST")).toEqual([{ metodo: "POST", url: "/api/deudas", body: { persona: "Ana", moneda: "ARS", total: 250000 } }]);
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Agregar una deuda" })).not.toBeInTheDocument());
  });

  it("no manda una deuda sin persona o sin total", async () => {
    const fetchMock = await renderDeudas();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Agregar una deuda" }));
    const dialogo = await screen.findByRole("dialog", { name: "Agregar una deuda" });
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(within(dialogo).getByText("Escribí quién te debe")).toBeInTheDocument();
    expect(within(dialogo).getByText("Escribí cuánto te debe, por ejemplo 10.000")).toBeInTheDocument();
    expect(llamadas(fetchMock, "POST")).toEqual([]);
  });

  it("un pago en dólares dice cuántos dólares son antes de guardarlo", async () => {
    const conPago: DeudaDTO = { ...JUAN, pagos: [...JUAN.pagos, pago("p9", "2026-12-05", 1534000, 1534)] };
    const fetchMock = await renderDeudas(DEUDAS, [["POST /api/deudas/d-juan/pagos", () => respond(conPago, 201)]]);
    const user = userEvent.setup();
    const dialogo = await abrirPagoDe("Juan");
    expect(within(dialogo).getByRole("button", { name: "¿Qué día te pagó? sábado 5 de diciembre" })).toBeInTheDocument();
    expect(within(dialogo).getByText("La última vez lo anotaste a $ 1.500.")).toBeInTheDocument();
    await user.type(within(dialogo).getByLabelText("¿Cuántos pesos te dio?"), "1.534.000");
    await user.type(within(dialogo).getByLabelText("¿A cuánto estaba el dólar?"), "1.534");
    expect(within(dialogo).getByText("Son US$ 1.000")).toBeInTheDocument();
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("Listo, anotado. A Juan le falta US$ 7.500")).toBeInTheDocument();
    expect(llamadas(fetchMock, "POST")).toEqual([
      { metodo: "POST", url: "/api/deudas/d-juan/pagos", body: { fecha: "2026-12-05", pesos: 1534000, cambio: 1534 } },
    ]);
  });

  it("en pesos no pide el cambio, y festeja cuando termina de pagar", async () => {
    const saldada: DeudaDTO = { ...MARTA, pagos: [...MARTA.pagos, pago("p9", "2026-12-05", 200000)] };
    const fetchMock = await renderDeudas(DEUDAS, [["POST /api/deudas/d-marta/pagos", () => respond(saldada, 201)]]);
    const user = userEvent.setup();
    const dialogo = await abrirPagoDe("Marta");
    expect(within(dialogo).queryByLabelText("¿A cuánto estaba el dólar?")).not.toBeInTheDocument();
    await user.type(within(dialogo).getByLabelText("¿Cuánto te pagó?"), "200.000");
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("¡Marta terminó de pagarte!")).toBeInTheDocument();
    expect(llamadas(fetchMock, "POST")[0].body).toEqual({ fecha: "2026-12-05", pesos: 200000, cambio: null });
  });

  it("si no se pudo guardar el pago, lo dice en el formulario sin borrar lo escrito", async () => {
    await renderDeudas(DEUDAS, [["POST /api/deudas/d-marta/pagos", () => respond({ error: "Error interno" }, 500)]]);
    const user = userEvent.setup();
    const dialogo = await abrirPagoDe("Marta");
    await user.type(within(dialogo).getByLabelText("¿Cuánto te pagó?"), "50.000");
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(await within(dialogo).findByText(ERROR_GUARDAR)).toBeInTheDocument();
    expect(within(dialogo).getByLabelText("¿Cuánto te pagó?")).toHaveValue("50.000");
  });

  it("sin deudas invita a agregar una", async () => {
    await renderDeudas([]);
    expect(await screen.findByText("Todavía no anotaste ninguna deuda. Empezá con “Agregar una deuda”.")).toBeInTheDocument();
    expect(screen.queryByText("Nadie te debe plata por ahora.")).not.toBeInTheDocument();
  });

  it("si todas terminaron de pagar, dice que nadie debe", async () => {
    await renderDeudas([{ ...JUAN, total: 1500 }]);
    expect(await screen.findByText("Nadie te debe plata por ahora.")).toBeInTheDocument();
  });

  it("mientras carga lo dice, y si falla explica qué hacer", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => undefined)));
    const { unmount } = renderWithProviders(<DeudasPage />, { route: "/deudas" });
    expect(screen.getByText("Cargando…")).toBeInTheDocument();
    unmount();
    stubApi(new Map<string, Handler>([["GET /api/deudas", () => respond({ error: "Error interno" }, 500)]]));
    renderWithProviders(<DeudasPage />, { route: "/deudas" });
    expect(await screen.findByText("No se pudieron cargar las deudas. Probá de nuevo en un rato.")).toBeInTheDocument();
  });
});
