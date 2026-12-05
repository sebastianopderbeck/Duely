import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Route, Routes, useNavigate } from "react-router-dom";
import type { DeudaDTO } from "@duely/shared";
import { JUAN, pago } from "../testing/deudas.js";
import { renderWithProviders } from "../testing/renderWithProviders.js";
import { llamadas, pendiente, respond, stubApi, type Handler } from "../testing/stubApi.js";
import { DeudaPage } from "./DeudaPage.js";

const AHORA = new Date("2026-12-05T15:00:00Z");
const PAGO_DE_DICIEMBRE = "Pago del 3 de dic.";

const ListaDeDeudas = () => {
  const navigate = useNavigate();
  return (
    <>
      <p>Lista de deudas</p>
      <button type="button" onClick={() => navigate(-1)}>Atrás</button>
    </>
  );
};

const renderDeuda = async (deudas: DeudaDTO[] = [JUAN], extra: [string, Handler][] = [], id = JUAN.id) => {
  const fetchMock = stubApi(new Map<string, Handler>([["GET /api/deudas", () => respond(deudas)], ...extra]));
  renderWithProviders(
    <Routes>
      <Route path="/deudas" element={<ListaDeDeudas />} />
      <Route path="/deudas/:id" element={<DeudaPage />} />
    </Routes>,
    { route: `/deudas/${id}` },
  );
  return fetchMock;
};

const filaDePago = (nombre: string): HTMLElement => screen.getByRole("listitem", { name: nombre });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(AHORA);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("DeudaPage", () => {
  it("muestra el resumen y los pagos por mes, del más nuevo al más viejo", async () => {
    await renderDeuda();
    expect(await screen.findByRole("heading", { level: 1, name: "Juan" })).toBeInTheDocument();
    expect(screen.getByText("Te debe US$ 10.000")).toBeInTheDocument();
    expect(screen.getByText("Falta US$ 8.500")).toBeInTheDocument();
    expect(screen.getAllByRole("heading", { level: 2 }).map(({ textContent }) => textContent)).toEqual(["Diciembre 2026", "Noviembre 2026"]);
    expect(filaDePago("Pago del 3 de dic.")).toHaveTextContent("$ 750.000 a $ 1.500");
    expect(filaDePago("Pago del 3 de dic.")).toHaveTextContent("US$ 500");
    expect(screen.getByRole("link", { name: "Volver a Deudas" })).toHaveAttribute("href", "/deudas");
  });

  it("cambiar un pago manda el pago corregido", async () => {
    const corregida: DeudaDTO = { ...JUAN, pagos: [JUAN.pagos[0], pago("p2", "2026-12-03", 900000, 1500)] };
    const fetchMock = await renderDeuda([JUAN], [["PUT /api/deudas/d-juan/pagos/p2", () => respond(corregida)]]);
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: "Pago del 3 de dic." });
    await user.click(within(filaDePago("Pago del 3 de dic.")).getByRole("button", { name: "Cambiar" }));
    const dialogo = await screen.findByRole("dialog", { name: "Cambiar el pago de Juan" });
    const pesos = within(dialogo).getByLabelText("¿Cuántos pesos te dio?");
    expect(pesos).toHaveValue("750.000");
    expect(within(dialogo).getByLabelText("¿A cuánto estaba el dólar?")).toHaveValue("1.500");
    await user.clear(pesos);
    await user.type(pesos, "900.000");
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("Listo, guardado")).toBeInTheDocument();
    expect(llamadas(fetchMock, "PUT")).toEqual([
      { metodo: "PUT", url: "/api/deudas/d-juan/pagos/p2", body: { fecha: "2026-12-03", pesos: 900000, cambio: 1500 } },
    ]);
  });

  it("borrar un pago avisa con «Deshacer», que lo vuelve a anotar", async () => {
    const sinElPago: DeudaDTO = { ...JUAN, pagos: [JUAN.pagos[0]] };
    const fetchMock = await renderDeuda([JUAN], [
      ["DELETE /api/deudas/d-juan/pagos/p2", () => respond(sinElPago)],
      ["POST /api/deudas/d-juan/pagos", () => respond(JUAN, 201)],
    ]);
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: "Pago del 3 de dic." });
    await user.click(within(filaDePago("Pago del 3 de dic.")).getByRole("button", { name: "Borrar" }));
    expect(await screen.findByText("Borraste el pago del 3 de dic.")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(llamadas(fetchMock, "POST")).toEqual([
      { metodo: "POST", url: "/api/deudas/d-juan/pagos", body: { fecha: "2026-12-03", pesos: 750000, cambio: 1500 } },
    ]));
  });

  it("borrar la deuda vuelve a la lista y se puede deshacer", async () => {
    const fetchMock = await renderDeuda([JUAN], [
      ["DELETE /api/deudas/d-juan", () => respond(null, 204)],
      ["POST /api/deudas/d-juan/restaurar", () => respond(JUAN)],
    ]);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Borrar la deuda" }));
    expect(await screen.findByText("Lista de deudas")).toBeInTheDocument();
    expect(await screen.findByText("Borraste la deuda de Juan")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(llamadas(fetchMock, "POST").map(({ url }) => url)).toEqual(["/api/deudas/d-juan/restaurar"]));
  });

  it("dos clics en «Borrar» borran el pago una sola vez", async () => {
    const { respuesta, responder } = pendiente();
    let pedidos = 0;
    const fetchMock = await renderDeuda([JUAN], [
      ["DELETE /api/deudas/d-juan/pagos/p2", () => (pedidos++ === 0 ? respuesta : respond({ error: "No encontrado" }, 404))],
    ]);
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: PAGO_DE_DICIEMBRE });
    await user.dblClick(within(filaDePago(PAGO_DE_DICIEMBRE)).getByRole("button", { name: "Borrar" }));
    responder(respond({ ...JUAN, pagos: [JUAN.pagos[0]] }));
    expect(await screen.findByText("Borraste el pago del 3 de dic.")).toBeInTheDocument();
    expect(llamadas(fetchMock, "DELETE")).toHaveLength(1);
  });

  it("dos clics en «Borrar la deuda» la borran una sola vez", async () => {
    const { respuesta, responder } = pendiente();
    const fetchMock = await renderDeuda([JUAN], [["DELETE /api/deudas/d-juan", () => respuesta]]);
    const user = userEvent.setup();
    await user.dblClick(await screen.findByRole("button", { name: "Borrar la deuda" }));
    responder(respond(null, 204));
    expect(await screen.findByText("Borraste la deuda de Juan")).toBeInTheDocument();
    expect(llamadas(fetchMock, "DELETE")).toHaveLength(1);
  });

  it("si «Deshacer» falla, lo avisa y deja intentarlo de nuevo", async () => {
    let intentos = 0;
    const fetchMock = await renderDeuda([JUAN], [
      ["DELETE /api/deudas/d-juan/pagos/p2", () => respond({ ...JUAN, pagos: [JUAN.pagos[0]] })],
      ["POST /api/deudas/d-juan/pagos", () => (intentos++ === 0 ? respond({ error: "Error" }, 500) : respond(JUAN, 201))],
    ]);
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: PAGO_DE_DICIEMBRE });
    await user.click(within(filaDePago(PAGO_DE_DICIEMBRE)).getByRole("button", { name: "Borrar" }));
    await user.click(await screen.findByRole("button", { name: "Deshacer" }));
    const aviso = await screen.findByRole("alert");
    expect(aviso).toHaveTextContent("No se pudo deshacer. Revisá la conexión a internet y tocá «Deshacer» de nuevo.");
    await user.click(within(aviso).getByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(llamadas(fetchMock, "POST")).toHaveLength(2));
  });

  it("después de borrar la deuda, «Atrás» no vuelve a la deuda borrada", async () => {
    await renderDeuda([JUAN], [["DELETE /api/deudas/d-juan", () => respond(null, 204)]]);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Borrar la deuda" }));
    await user.click(await screen.findByRole("button", { name: "Atrás" }));
    expect(screen.getByText("Lista de deudas")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { level: 1, name: "Juan" })).not.toBeInTheDocument();
  });

  it("si el pago ya no existe, el formulario lo dice en vez de culpar a internet", async () => {
    await renderDeuda();
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: PAGO_DE_DICIEMBRE });
    await user.click(within(filaDePago(PAGO_DE_DICIEMBRE)).getByRole("button", { name: "Cambiar" }));
    const dialogo = await screen.findByRole("dialog", { name: "Cambiar el pago de Juan" });
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(await within(dialogo).findByText("No se pudo guardar porque ya no está: puede que lo hayas borrado. Cerrá esta ventana y fijate en la lista.")).toBeInTheDocument();
  });

  it("cambiar un pago que termina la deuda lo festeja", async () => {
    const pagada: DeudaDTO = { ...JUAN, pagos: [JUAN.pagos[0], pago("p2", "2026-12-03", 13500000, 1500)] };
    await renderDeuda([JUAN], [["PUT /api/deudas/d-juan/pagos/p2", () => respond(pagada)]]);
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: PAGO_DE_DICIEMBRE });
    await user.click(within(filaDePago(PAGO_DE_DICIEMBRE)).getByRole("button", { name: "Cambiar" }));
    const dialogo = await screen.findByRole("dialog", { name: "Cambiar el pago de Juan" });
    const pesos = within(dialogo).getByLabelText("¿Cuántos pesos te dio?");
    await user.clear(pesos);
    await user.type(pesos, "13.500.000");
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("¡Juan terminó de pagarte!")).toBeInTheDocument();
  });

  it("bajar el total hasta lo que ya pagó lo festeja", async () => {
    await renderDeuda([JUAN], [["PATCH /api/deudas/d-juan", () => respond({ ...JUAN, total: 1500 })]]);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Cambiar la deuda" }));
    const dialogo = await screen.findByRole("dialog", { name: "Cambiar la deuda de Juan" });
    const total = within(dialogo).getByLabelText("¿Cuánto te debe en total?");
    await user.clear(total);
    await user.type(total, "1.500");
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("¡Juan terminó de pagarte!")).toBeInTheDocument();
  });

  it("cambiar la deuda con pagos no deja cambiar la moneda", async () => {
    const fetchMock = await renderDeuda([JUAN], [["PATCH /api/deudas/d-juan", () => respond({ ...JUAN, total: 12000 })]]);
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Cambiar la deuda" }));
    const dialogo = await screen.findByRole("dialog", { name: "Cambiar la deuda de Juan" });
    expect(within(dialogo).queryByRole("group", { name: "¿En qué moneda es la deuda?" })).not.toBeInTheDocument();
    expect(within(dialogo).getByText("Es en dólares. No se puede cambiar porque ya tiene pagos anotados.")).toBeInTheDocument();
    const total = within(dialogo).getByLabelText("¿Cuánto te debe en total?");
    await user.clear(total);
    await user.type(total, "12.000");
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("Listo, guardado")).toBeInTheDocument();
    expect(llamadas(fetchMock, "PATCH")[0].body).toEqual({ persona: "Juan", moneda: "USD", total: 12000 });
  });

  it("sin pagos lo dice", async () => {
    await renderDeuda([{ ...JUAN, pagos: [] }]);
    expect(await screen.findByText("Todavía no anotaste ningún pago.")).toBeInTheDocument();
  });

  it("una deuda que no existe lo dice y deja volver", async () => {
    await renderDeuda([JUAN], [], "otra");
    expect(await screen.findByText("No encontramos esa deuda. Puede que la hayas borrado.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver a Deudas" })).toBeInTheDocument();
  });
});
