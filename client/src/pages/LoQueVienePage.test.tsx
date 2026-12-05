import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { onlineManager } from "@tanstack/react-query";
import { AVISO_SUGERIDO, ERROR_GUARDAR } from "../domain/textos.js";
import { MEDIOS, TIPOS } from "../testing/fixtures.js";
import { AHORA, DATOS, METROGAS_DICIEMBRE, NETFLIX, NETFLIX_DICIEMBRE, rutasDelEscenario } from "../testing/escenarioDiciembre.js";
import { renderWithProviders } from "../testing/renderWithProviders.js";
import { llamadas, pendiente, respond, stubApi, type Handler } from "../testing/stubApi.js";
import { LoQueVienePage } from "./LoQueVienePage.js";

const RUTA_METROGAS = "PUT /api/vencimientos/g-metrogas/2026-12";

const renderPagina = (extra: [string, Handler][] = [], datos = DATOS) => {
  const fetchMock = stubApi(rutasDelEscenario(datos, extra));
  renderWithProviders(<LoQueVienePage />);
  return fetchMock;
};

const fila = (nombre: string) => screen.getByRole("listitem", { name: nombre });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(AHORA);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  onlineManager.setOnline(true);
});

describe("LoQueVienePage", () => {
  it("saluda, dice cuánto queda y agrupa por urgencia", async () => {
    renderPagina();
    expect(await screen.findByRole("heading", { level: 1, name: "¡Hola, Usuaria!" })).toBeInTheDocument();
    expect(await screen.findByText("Te quedan ≈ $ 138.200 por pagar en diciembre (faltan 2 montos).")).toBeInTheDocument();
    expect(await screen.findByText("Y $ 48.300 que ya vencieron en meses anteriores.")).toBeInTheDocument();
    const titulos = screen.getAllByRole("heading", { level: 2 }).map(({ textContent }) => textContent);
    expect(titulos).toEqual(["Ya venció", "Esta semana", "Más adelante", "Ya pagados en diciembre"]);
    const enGrupo = (titulo: string) =>
      within(screen.getByRole("region", { name: titulo })).getAllByRole("listitem").map((item) => item.getAttribute("aria-label") ?? item.textContent);
    expect(within(screen.getByRole("region", { name: "Ya venció" })).getByRole("listitem", { name: "Edenor de noviembre" })).toBeInTheDocument();
    expect(enGrupo("Esta semana")).toHaveLength(3);
    expect(enGrupo("Más adelante")).toHaveLength(2);
  });

  it("cada fila dice lo que hace falta", async () => {
    renderPagina();
    await screen.findByRole("listitem", { name: "Seguro camioneta" });
    expect(fila("Seguro camioneta")).toHaveTextContent(AVISO_SUGERIDO);
    expect(fila("Aysa")).toHaveTextContent("Falta el monto");
    expect(within(fila("Aysa")).getByRole("button", { name: "Anotar monto" })).toBeInTheDocument();
    expect(fila("Aysa")).toHaveTextContent("≈ 11 de dic.");
    expect(fila("Telecentro")).toHaveTextContent("hoy");
    expect(fila("Edenor de noviembre")).toHaveTextContent("de noviembre");
  });

  it("pagar un sugerido pregunta y manda el monto sugerido", async () => {
    const fetchMock = renderPagina([["PUT /api/vencimientos/g-seguro/2026-12", (body) => respond({ gastoId: "g-seguro", mes: "2026-12", pagadoEn: AHORA.toISOString(), ...(body as object) })]]);
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: "Seguro camioneta" });

    await user.click(within(fila("Seguro camioneta")).getByRole("button", { name: "Ya lo pagué" }));
    expect(within(fila("Seguro camioneta")).getByText("¿Pagaste $ 92.000?")).toBeInTheDocument();
    expect(within(fila("Seguro camioneta")).getByRole("button", { name: "Fue otro monto" })).toBeInTheDocument();
    await user.click(within(fila("Seguro camioneta")).getByRole("button", { name: "Sí" }));

    await waitFor(() => expect(llamadas(fetchMock, "PUT")).toHaveLength(1));
    expect(llamadas(fetchMock, "PUT")[0]).toMatchObject({
      url: "/api/vencimientos/g-seguro/2026-12",
      body: { fecha: "2026-12-15", monto: 92000, pagado: true, noSePaga: false },
    });
  });

  it("pintar avisa con «Deshacer», que manda lo que estaba antes", async () => {
    const fetchMock = renderPagina([[RUTA_METROGAS, (body) => respond({ ...METROGAS_DICIEMBRE, ...(body as object) })]]);
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: "Metrogas" });

    await user.click(within(fila("Metrogas")).getByRole("button", { name: "Ya lo pagué" }));

    expect(await screen.findByText("Listo, Metrogas quedó pagado")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("listitem", { name: "Metrogas" })).not.toBeInTheDocument(), { timeout: 2500 });
    expect(await screen.findByRole("button", { name: /2 pagos por \$ 39\.200/ })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(llamadas(fetchMock, "PUT")).toHaveLength(2));
    expect(llamadas(fetchMock, "PUT")[1].body).toEqual({ fecha: "2026-12-09", monto: 31200, pagado: false, noSePaga: false });
    expect(await screen.findByRole("listitem", { name: "Metrogas" })).toBeInTheDocument();
  });

  it("si no se pudo guardar, la fila vuelve y avisa qué hacer", async () => {
    renderPagina([[RUTA_METROGAS, () => respond({ error: "Error interno" }, 500)]]);
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: "Metrogas" });

    await user.click(within(fila("Metrogas")).getByRole("button", { name: "Ya lo pagué" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(ERROR_GUARDAR);
    expect(await within(await screen.findByRole("listitem", { name: "Metrogas" })).findByRole("button", { name: "Ya lo pagué" })).toBeEnabled();
  });

  it("sin internet, «Ya lo pagué» no queda pintado: la fila vuelve y avisa qué hacer", async () => {
    renderPagina([[RUTA_METROGAS, () => Promise.reject(new TypeError("Failed to fetch"))]]);
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: "Metrogas" });
    onlineManager.setOnline(false);

    await user.click(within(fila("Metrogas")).getByRole("button", { name: "Ya lo pagué" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(ERROR_GUARDAR);
    expect(await within(await screen.findByRole("listitem", { name: "Metrogas" })).findByRole("button", { name: "Ya lo pagué" })).toBeEnabled();
  });

  it("dos clics seguidos en «Ya lo pagué» mandan un solo pedido", async () => {
    const { respuesta } = pendiente();
    const fetchMock = renderPagina([[RUTA_METROGAS, () => respuesta]]);
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: "Metrogas" });

    await user.dblClick(within(fila("Metrogas")).getByRole("button", { name: "Ya lo pagué" }));

    await waitFor(() => expect(llamadas(fetchMock, "PUT")).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(llamadas(fetchMock, "PUT")).toHaveLength(1);
  });

  it("filtrar por tipo deja solo esos y lo avisa", async () => {
    renderPagina();
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: "Metrogas" });

    await user.click(screen.getByRole("button", { name: "Seguros" }));

    await waitFor(() => expect(screen.queryByRole("listitem", { name: "Metrogas" })).not.toBeInTheDocument());
    expect(screen.getByRole("listitem", { name: "Seguro camioneta" })).toBeInTheDocument();
    expect(screen.getByText("Mostrando solo Seguros")).toBeInTheDocument();
    expect(await screen.findByText("Te quedan ≈ $ 92.000 por pagar en diciembre.")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Ver todos" }));
    expect(await screen.findByRole("listitem", { name: "Metrogas" })).toBeInTheDocument();
    expect(screen.queryByText("Mostrando solo Seguros")).not.toBeInTheDocument();
  });

  it("los pagados del mes empiezan cerrados y se pueden despintar", async () => {
    const fetchMock = renderPagina([["PUT /api/vencimientos/g-netflix/2026-12", (body) => respond({ ...NETFLIX_DICIEMBRE, ...(body as object) })]]);
    const user = userEvent.setup();
    const seccion = await screen.findByRole("region", { name: "Ya pagados en diciembre" });
    const resumen = within(seccion).getByRole("button", { name: /1 pago por \$ 8\.000/ });
    expect(resumen).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Despintar" })).not.toBeInTheDocument();

    await user.click(resumen);
    const pagado = await screen.findByRole("listitem", { name: NETFLIX.nombre });
    await user.click(within(pagado).getByRole("button", { name: "Despintar" }));

    await waitFor(() => expect(llamadas(fetchMock, "PUT")).toHaveLength(1));
    expect(llamadas(fetchMock, "PUT")[0].body).toEqual({ fecha: "2026-12-02", monto: 8000, pagado: false, noSePaga: false });
  });

  it("«Anotar monto» y «Fue otro monto» abren el editor de ese vencimiento", async () => {
    renderPagina();
    const user = userEvent.setup();
    await screen.findByRole("listitem", { name: "Aysa" });

    await user.click(within(fila("Aysa")).getByRole("button", { name: "Anotar monto" }));
    expect(await screen.findByRole("dialog", { name: "Aysa · diciembre" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await user.click(within(fila("Seguro camioneta")).getByRole("button", { name: "Ya lo pagué" }));
    await user.click(within(fila("Seguro camioneta")).getByRole("button", { name: "Fue otro monto" }));
    expect(await screen.findByRole("dialog", { name: "Seguro camioneta · diciembre" })).toBeInTheDocument();
    expect(screen.getByLabelText("¿Cuánto es?")).toHaveValue("92.000");
  });

  it("sin gastos invita a agregar uno", async () => {
    renderPagina([], { tipos: TIPOS, medios: MEDIOS, gastos: [], anotados: [] });
    expect(await screen.findByText("Todavía no cargaste ningún gasto.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Agregar un gasto" })).toHaveAttribute("href", "/gastos?nuevo=1");
  });

  it("con todo pagado dice que no hay nada para pagar", async () => {
    renderPagina([], { tipos: TIPOS, medios: MEDIOS, gastos: [NETFLIX], anotados: [NETFLIX_DICIEMBRE] });
    expect(await screen.findByText("No tenés nada para pagar por ahora.")).toBeInTheDocument();
  });

  it("mientras carga lo dice, y si falla explica qué hacer", async () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => undefined)));
    const { unmount } = renderWithProviders(<LoQueVienePage />);
    expect(screen.getByText("Cargando…")).toBeInTheDocument();
    unmount();

    renderPagina([["GET /api/gastos", () => respond({ error: "Error interno" }, 500)]]);
    expect(await screen.findByText("No se pudieron cargar tus gastos. Probá de nuevo en un rato.")).toBeInTheDocument();
  });
});
