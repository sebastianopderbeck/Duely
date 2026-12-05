import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { GastoDTO } from "@duely/shared";
import { AHORA, DATOS, EDENOR, GASTOS, rutasDelEscenario } from "../testing/escenarioDiciembre.js";
import { MEDIO_TRANSFERENCIA, TIPO_CASA, gasto } from "../testing/fixtures.js";
import { renderWithProviders } from "../testing/renderWithProviders.js";
import { llamadas, pendiente, respond, stubApi, type DatosDePrueba, type Handler } from "../testing/stubApi.js";
import { MisGastosPage } from "./MisGastosPage.js";

interface Opciones {
  datos?: DatosDePrueba;
  extra?: [string, Handler][];
  route?: string;
}

const SIN_NADA: DatosDePrueba = { ...DATOS, gastos: [], anotados: [] };
const EDENOR_DE_BAJA: GastoDTO = { ...EDENOR, hasta: "2026-11" };
const CON_EDENOR_DE_BAJA: DatosDePrueba = { ...DATOS, gastos: GASTOS.map((uno) => (uno.id === EDENOR.id ? EDENOR_DE_BAJA : uno)) };

const renderGastos = async ({ datos = DATOS, extra = [], route = "/gastos" }: Opciones = {}) => {
  const fetchMock = stubApi(rutasDelEscenario(datos, extra));
  renderWithProviders(<MisGastosPage />, { route });
  await screen.findByRole("heading", { level: 1, name: "Mis gastos", hidden: true });
  return fetchMock;
};

const itemDe = (nombre: string): HTMLElement => screen.getByRole("listitem", { name: nombre });

const abrirNuevo = async (): Promise<HTMLElement> => {
  await userEvent.setup().click(screen.getByRole("button", { name: "Agregar un gasto" }));
  return screen.findByRole("dialog", { name: "Agregar un gasto" });
};

const elegir = async (dialogo: HTMLElement, pregunta: string, opcion: string) => {
  await userEvent.setup().click(within(within(dialogo).getByRole("group", { name: pregunta })).getByRole("button", { name: opcion }));
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(AHORA);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("MisGastosPage", () => {
  it("sin gastos invita a agregar uno", async () => {
    await renderGastos({ datos: SIN_NADA });
    expect(screen.getByText("Todavía no cargaste ningún gasto. Empezá con “Agregar un gasto”.")).toBeInTheDocument();
    expect(await abrirNuevo()).toBeInTheDocument();
  });

  it("los activos van agrupados por tipo, con medio, frecuencia y sus botones", async () => {
    await renderGastos();
    expect(screen.getAllByRole("heading", { level: 2 }).map(({ textContent }) => textContent)).toEqual(["Casa", "Seguros", "Suscripciones"]);
    const seguro = itemDe("Seguro camioneta");
    expect(within(seguro).getByText("Visa 1234 · Todos los meses")).toBeInTheDocument();
    expect(within(seguro).getByRole("button", { name: "Cambiar" })).toBeInTheDocument();
    expect(within(seguro).getByRole("button", { name: "Ya no lo pago" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Dados de baja/ })).not.toBeInTheDocument();
  });

  it("el formulario pregunta en orden y «Sí» pide hasta qué mes", async () => {
    await renderGastos();
    const dialogo = await abrirNuevo();
    expect(within(dialogo).getAllByText(/^¿/).map(({ textContent }) => textContent)).toEqual([
      "¿Cómo se llama?", "¿De qué tipo es?", "¿Cómo se paga?", "¿En qué moneda?", "¿Cada cuánto se paga?",
      "¿Qué día suele vencer? (opcional)", "¿Desde qué mes?", "¿Termina en algún mes?",
    ]);
    const moneda = within(dialogo).getByRole("group", { name: "¿En qué moneda?" });
    expect(within(moneda).getAllByRole("button").map(({ textContent }) => textContent)).toEqual(["Pesos", "Dólares"]);
    expect(within(moneda).getByRole("button", { name: "Pesos" })).toHaveAttribute("aria-pressed", "true");
    const desde = within(dialogo).getByRole("group", { name: "¿Desde qué mes?" });
    expect(within(desde).getByRole("combobox", { name: "Mes" })).toHaveValue("12");
    expect(within(desde).getByRole("combobox", { name: "Año" })).toHaveValue("2026");
    expect(within(dialogo).queryByRole("group", { name: "¿Hasta qué mes?" })).not.toBeInTheDocument();
    await elegir(dialogo, "¿Termina en algún mes?", "Sí");
    expect(within(dialogo).getByRole("group", { name: "¿Hasta qué mes?" })).toBeInTheDocument();
    expect(within(dialogo).getByRole("button", { name: "Guardar" })).toBeInTheDocument();
    expect(within(dialogo).getByRole("button", { name: "Cancelar" })).toBeInTheDocument();
  });

  it("sin completar no guarda y dice qué falta", async () => {
    const fetchMock = await renderGastos();
    const dialogo = await abrirNuevo();
    await userEvent.setup().click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(within(dialogo).getByText("Escribí cómo se llama")).toBeInTheDocument();
    expect(within(dialogo).getByText("Elegí un tipo")).toBeInTheDocument();
    expect(within(dialogo).getByText("Elegí cómo se paga")).toBeInTheDocument();
    expect(llamadas(fetchMock, "POST")).toEqual([]);
  });

  it("guardar uno nuevo lo manda, cierra y avisa", async () => {
    const fetchMock = await renderGastos({
      datos: SIN_NADA,
      extra: [["POST /api/gastos", () => respond(gasto("g-nuevo", "Edenor", { diaHabitual: 20, desde: "2026-12" }), 201)]],
    });
    const user = userEvent.setup();
    const dialogo = await abrirNuevo();
    await user.type(within(dialogo).getByRole("textbox", { name: "¿Cómo se llama?" }), "Edenor");
    await elegir(dialogo, "¿De qué tipo es?", "Casa");
    await elegir(dialogo, "¿Cómo se paga?", "Transferencia");
    await user.type(within(dialogo).getByRole("textbox", { name: "¿Qué día suele vencer? (opcional)" }), "20");
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(llamadas(fetchMock, "POST")).toEqual([{
      metodo: "POST",
      url: "/api/gastos",
      body: {
        nombre: "Edenor", tipoId: TIPO_CASA.id, medioId: MEDIO_TRANSFERENCIA.id, moneda: "ARS", frecuencia: "mensual",
        diaHabitual: 20, desde: "2026-12", hasta: null,
      },
    }]));
    expect(await screen.findByText("Listo, Edenor quedó agregado")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
  });

  it("si no se pudo guardar, el formulario queda abierto con lo escrito", async () => {
    await renderGastos({ datos: SIN_NADA, extra: [["POST /api/gastos", () => respond({ error: "Error interno" }, 500)]] });
    const user = userEvent.setup();
    const dialogo = await abrirNuevo();
    await user.type(within(dialogo).getByRole("textbox", { name: "¿Cómo se llama?" }), "Edenor");
    await elegir(dialogo, "¿De qué tipo es?", "Casa");
    await elegir(dialogo, "¿Cómo se paga?", "Transferencia");
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("No se pudo guardar. Revisá la conexión a internet y probá de nuevo.")).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Agregar un gasto" })).toBeInTheDocument();
    expect(within(dialogo).getByRole("textbox", { name: "¿Cómo se llama?" })).toHaveValue("Edenor");
  });

  it("«Cambiar» abre el formulario con lo que tiene y guarda los cambios", async () => {
    const fetchMock = await renderGastos({ extra: [["PATCH /api/gastos/g-edenor", (body) => respond({ ...EDENOR, ...(body as object) })]] });
    const user = userEvent.setup();
    await user.click(within(itemDe("Edenor")).getByRole("button", { name: "Cambiar" }));
    const dialogo = await screen.findByRole("dialog", { name: "Cambiar Edenor" });
    const nombre = within(dialogo).getByRole("textbox", { name: "¿Cómo se llama?" });
    expect(nombre).toHaveValue("Edenor");
    expect(within(dialogo).getByRole("textbox", { name: "¿Qué día suele vencer? (opcional)" })).toHaveValue("20");
    await user.clear(nombre);
    await user.type(nombre, "Edenor casa");
    await user.click(within(dialogo).getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(llamadas(fetchMock, "PATCH")).toEqual([{
      metodo: "PATCH",
      url: "/api/gastos/g-edenor",
      body: {
        nombre: "Edenor casa", tipoId: TIPO_CASA.id, medioId: MEDIO_TRANSFERENCIA.id, moneda: "ARS", frecuencia: "mensual",
        diaHabitual: 20, desde: "2026-10", hasta: null,
      },
    }]));
    expect(await screen.findByText("Listo, guardado")).toBeInTheDocument();
  });

  it("«Ya no lo pago» lo da de baja este mes, con «Deshacer»", async () => {
    const fetchMock = await renderGastos({ extra: [["PATCH /api/gastos/g-edenor", (body) => respond({ ...EDENOR, ...(body as object) })]] });
    const user = userEvent.setup();
    await user.click(within(itemDe("Edenor")).getByRole("button", { name: "Ya no lo pago" }));
    expect(await screen.findByText("Listo, Edenor quedó dado de baja")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(llamadas(fetchMock, "PATCH").map(({ body }) => body)).toEqual([{ hasta: "2026-12" }, { hasta: null }]));
  });

  it("si «Deshacer» falla, lo avisa y deja intentarlo de nuevo", async () => {
    let pedidos = 0;
    const fetchMock = await renderGastos({
      extra: [["PATCH /api/gastos/g-edenor", (body) => (pedidos++ === 1 ? respond({ error: "Error" }, 500) : respond({ ...EDENOR, ...(body as object) }))]],
    });
    const user = userEvent.setup();
    await user.click(within(itemDe("Edenor")).getByRole("button", { name: "Ya no lo pago" }));
    await user.click(await screen.findByRole("button", { name: "Deshacer" }));
    const aviso = await screen.findByRole("alert");
    expect(aviso).toHaveTextContent("No se pudo deshacer. Revisá la conexión a internet y tocá «Deshacer» de nuevo.");
    await user.click(within(aviso).getByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(llamadas(fetchMock, "PATCH").map(({ body }) => body)).toEqual([{ hasta: "2026-12" }, { hasta: null }, { hasta: null }]));
  });

  it("dos clics en «Ya no lo pago» lo dan de baja una sola vez", async () => {
    const { respuesta, responder } = pendiente();
    const fetchMock = await renderGastos({ extra: [["PATCH /api/gastos/g-edenor", () => respuesta]] });
    await userEvent.setup().dblClick(within(itemDe("Edenor")).getByRole("button", { name: "Ya no lo pago" }));
    responder(respond(EDENOR_DE_BAJA));
    expect(await screen.findByText("Listo, Edenor quedó dado de baja")).toBeInTheDocument();
    expect(llamadas(fetchMock, "PATCH")).toHaveLength(1);
  });

  it("uno que todavía no empezó se borra al darlo de baja", async () => {
    const COLEGIO = gasto("g-colegio", "Colegio", { desde: "2027-03" });
    const fetchMock = await renderGastos({
      datos: { ...DATOS, gastos: [...GASTOS, COLEGIO] },
      extra: [["DELETE /api/gastos/g-colegio", () => respond(null, 204)]],
    });
    await userEvent.setup().click(within(itemDe("Colegio")).getByRole("button", { name: "Ya no lo pago" }));
    expect(await screen.findByText("Listo, Colegio quedó borrado")).toBeInTheDocument();
    expect(llamadas(fetchMock, "DELETE").map(({ url }) => url)).toEqual(["/api/gastos/g-colegio"]);
    expect(llamadas(fetchMock, "PATCH")).toEqual([]);
  });

  it("los dados de baja van aparte y cerrados; «Borrar» se puede deshacer", async () => {
    const fetchMock = await renderGastos({
      datos: CON_EDENOR_DE_BAJA,
      extra: [
        ["DELETE /api/gastos/g-edenor", () => respond(null, 204)],
        ["POST /api/gastos/g-edenor/restaurar", () => respond(EDENOR_DE_BAJA)],
      ],
    });
    const user = userEvent.setup();
    expect(screen.queryByRole("listitem", { name: "Edenor" })).not.toBeInTheDocument();
    const deBaja = screen.getByRole("button", { name: "Dados de baja (1)" });
    expect(deBaja).toHaveAttribute("aria-expanded", "false");
    await user.click(deBaja);
    const edenor = await screen.findByRole("listitem", { name: "Edenor" });
    expect(within(edenor).getByRole("button", { name: "Lo vuelvo a pagar" })).toBeInTheDocument();
    await user.click(within(edenor).getByRole("button", { name: "Borrar" }));
    expect(await screen.findByText("Listo, Edenor quedó borrado")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(llamadas(fetchMock, "POST").map(({ url }) => url)).toEqual(["/api/gastos/g-edenor/restaurar"]));
    expect(llamadas(fetchMock, "DELETE").map(({ url }) => url)).toEqual(["/api/gastos/g-edenor"]);
  });

  it("«Lo vuelvo a pagar» lo devuelve a la lista", async () => {
    const fetchMock = await renderGastos({
      datos: CON_EDENOR_DE_BAJA,
      extra: [["PATCH /api/gastos/g-edenor", (body) => respond({ ...EDENOR_DE_BAJA, ...(body as object) })]],
    });
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Dados de baja (1)" }));
    await user.click(within(await screen.findByRole("listitem", { name: "Edenor" })).getByRole("button", { name: "Lo vuelvo a pagar" }));
    expect(await screen.findByText("Listo, Edenor volvió a tus gastos")).toBeInTheDocument();
    expect(llamadas(fetchMock, "PATCH").map(({ body }) => body)).toEqual([{ hasta: null }]);
  });

  it("al abrir el formulario, el cursor queda en «¿Cómo se llama?», también en modo estricto", async () => {
    stubApi(rutasDelEscenario());
    renderWithProviders(<StrictMode><MisGastosPage /></StrictMode>, { route: "/gastos" });
    await screen.findByRole("heading", { level: 1, name: "Mis gastos" });
    const dialogo = await abrirNuevo();
    await waitFor(() => expect(within(dialogo).getByRole("textbox", { name: "¿Cómo se llama?" })).toHaveFocus());
  });

  it("llegar desde «Agregar un gasto» de otra pantalla abre el formulario", async () => {
    await renderGastos({ route: "/gastos?nuevo=1" });
    expect(await screen.findByRole("dialog", { name: "Agregar un gasto" })).toBeInTheDocument();
  });
});
