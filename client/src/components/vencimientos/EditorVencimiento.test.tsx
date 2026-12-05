import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { VencimientoVista } from "@vencimientos/shared";
import { AVISO_SUGERIDO } from "../../domain/textos.js";
import { anotado, gasto, vista } from "../../testing/fixtures.js";
import { AHORA, METROGAS, METROGAS_DICIEMBRE, NETFLIX, NETFLIX_DICIEMBRE, SEGURO } from "../../testing/escenarioDiciembre.js";
import { renderWithProviders } from "../../testing/renderWithProviders.js";
import { llamadas, respond, stubApi } from "../../testing/stubApi.js";
import { EditorVencimiento } from "./EditorVencimiento.js";

const METROGAS_ANOTADO = vista(METROGAS, "2026-12", "2026-12-09", { monto: 31200, anotado: METROGAS_DICIEMBRE });
const SEGURO_SUGERIDO = vista(SEGURO, "2026-12", "2026-12-15", { monto: 92000, montoSugerido: true, fechaSugerida: true, estado: "sugerido" });
const NETFLIX_PAGADO = vista(NETFLIX, "2026-12", "2026-12-02", { monto: 8000, pagado: true, estado: "pagado", anotado: NETFLIX_DICIEMBRE });
const HOSTING = gasto("g-hosting", "Hosting", { moneda: "USD", desde: "2026-12" });
const HOSTING_ANOTADO = vista(HOSTING, "2026-12", "2026-12-10", { monto: 12 });
const HOSTING_NO_SE_PAGA = vista(HOSTING, "2026-12", "2026-12-10", {
  monto: null,
  noSePaga: true,
  estado: "noSePaga",
  anotado: anotado("2026-12", null, { gastoId: HOSTING.id, noSePaga: true }),
});

interface EditorControladoProps {
  inicial: VencimientoVista;
  onClose: () => void;
}

const EditorControlado = ({ inicial, onClose }: EditorControladoProps) => {
  const [abierta, setAbierta] = useState<VencimientoVista | null>(inicial);
  const cerrar = () => {
    onClose();
    setAbierta(null);
  };
  return <EditorVencimiento vista={abierta} onClose={cerrar} />;
};

const renderEditor = (abierta: VencimientoVista) => {
  const fetchMock = stubApi(new Map([[`PUT /api/vencimientos/${abierta.gasto.id}/${abierta.mes}`, (body) => respond({ gastoId: abierta.gasto.id, mes: abierta.mes, pagadoEn: null, ...(body as object) })]]));
  const onClose = vi.fn();
  renderWithProviders(<EditorControlado inicial={abierta} onClose={onClose} />);
  return { fetchMock, onClose, user: userEvent.setup() };
};

const cuerpoDelPut = async (fetchMock: ReturnType<typeof stubApi>) => {
  await waitFor(() => expect(llamadas(fetchMock, "PUT")).toHaveLength(1));
  return llamadas(fetchMock, "PUT")[0].body;
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(AHORA);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("EditorVencimiento", () => {
  it("dice qué vencimiento es y trae la fecha y el monto", () => {
    renderEditor(METROGAS_ANOTADO);
    expect(screen.getByRole("dialog", { name: "Metrogas · diciembre" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "¿Qué día vence? miércoles 9 de diciembre" })).toHaveAttribute("aria-haspopup", "dialog");
    expect(screen.getByLabelText("¿Cuánto es?")).toHaveValue("31.200");
    expect(screen.getByText("$")).toBeInTheDocument();
  });

  it("en dólares el monto va con US$", () => {
    renderEditor(HOSTING_ANOTADO);
    expect(screen.getByText("US$")).toBeInTheDocument();
    expect(screen.getByLabelText("¿Cuánto es?")).toHaveValue("12");
  });

  it("«Guardar» manda lo escrito y cierra", async () => {
    const { fetchMock, onClose, user } = renderEditor(METROGAS_ANOTADO);
    await user.clear(screen.getByLabelText("¿Cuánto es?"));
    await user.type(screen.getByLabelText("¿Cuánto es?"), "32.500");
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    expect(await cuerpoDelPut(fetchMock)).toEqual({ fecha: "2026-12-09", monto: 32500, pagado: false, noSePaga: false });
    expect(onClose).toHaveBeenCalled();
  });

  it("el día se cambia desde el calendario", async () => {
    const { fetchMock, user } = renderEditor(METROGAS_ANOTADO);
    await user.click(screen.getByRole("button", { name: "¿Qué día vence? miércoles 9 de diciembre" }));
    const calendario = await screen.findByRole("dialog", { name: "Elegí el día" });
    await user.click(within(calendario).getByRole("gridcell", { name: "11" }));
    expect(screen.getByRole("button", { name: "¿Qué día vence? viernes 11 de diciembre" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    expect(await cuerpoDelPut(fetchMock)).toEqual({ fecha: "2026-12-11", monto: 31200, pagado: false, noSePaga: false });
  });

  it("con un monto que no es un número, explica y no manda nada", async () => {
    const { fetchMock, onClose, user } = renderEditor(METROGAS_ANOTADO);
    await user.clear(screen.getByLabelText("¿Cuánto es?"));
    await user.type(screen.getByLabelText("¿Cuánto es?"), "abc");
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    expect(screen.getByText("Escribí el monto con números, por ejemplo 92.000")).toBeInTheDocument();
    expect(llamadas(fetchMock, "PUT")).toHaveLength(0);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("«Ya lo pagué» lo guarda pagado y cierra", async () => {
    const { fetchMock, onClose, user } = renderEditor(METROGAS_ANOTADO);
    await user.click(screen.getByRole("button", { name: "Ya lo pagué" }));
    expect(await cuerpoDelPut(fetchMock)).toEqual({ fecha: "2026-12-09", monto: 31200, pagado: true, noSePaga: false });
    expect(onClose).toHaveBeenCalled();
    expect(await screen.findByText("Listo, Metrogas quedó pagado")).toBeInTheDocument();
  });

  it("para pagarlo hace falta el monto", async () => {
    const { fetchMock, user } = renderEditor(METROGAS_ANOTADO);
    await user.clear(screen.getByLabelText("¿Cuánto es?"));
    await user.click(screen.getByRole("button", { name: "Ya lo pagué" }));
    expect(screen.getByText("Escribí cuánto pagaste")).toBeInTheDocument();
    expect(llamadas(fetchMock, "PUT")).toHaveLength(0);
  });

  it("en uno pagado, el botón lo despinta", async () => {
    const { fetchMock, user } = renderEditor(NETFLIX_PAGADO);
    expect(screen.queryByRole("button", { name: "Ya lo pagué" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Despintar" }));
    expect(await cuerpoDelPut(fetchMock)).toEqual({ fecha: "2026-12-02", monto: 8000, pagado: false, noSePaga: false });
  });

  it("«Este mes no se paga» lo marca así, sin pagarlo", async () => {
    const { fetchMock, onClose, user } = renderEditor(METROGAS_ANOTADO);
    await user.click(screen.getByRole("button", { name: "Este mes no se paga" }));
    expect(await cuerpoDelPut(fetchMock)).toEqual({ fecha: "2026-12-09", monto: 31200, pagado: false, noSePaga: true });
    expect(onClose).toHaveBeenCalled();
  });

  it("en uno que no se paga, se puede volver atrás", async () => {
    const { fetchMock, user } = renderEditor(HOSTING_NO_SE_PAGA);
    expect(screen.getByText("Este mes no se paga, así que no suma ni aparece como pendiente.")).toBeInTheDocument();
    expect(screen.queryByLabelText("¿Cuánto es?")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Este mes no se paga" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Este mes sí se paga" }));
    expect(await cuerpoDelPut(fetchMock)).toEqual({ fecha: "2026-12-10", monto: null, pagado: false, noSePaga: false });
  });

  it("un sugerido se explica y se puede confirmar sin pagarlo", async () => {
    const { fetchMock, user } = renderEditor(SEGURO_SUGERIDO);
    expect(screen.getByText(AVISO_SUGERIDO)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Confirmar este monto" }));
    expect(await cuerpoDelPut(fetchMock)).toEqual({ fecha: "2026-12-15", monto: 92000, pagado: false, noSePaga: false });
  });

  it("después de guardar avisa y «Deshacer» vuelve a lo anotado antes", async () => {
    const { fetchMock, user } = renderEditor(METROGAS_ANOTADO);
    await user.clear(screen.getByLabelText("¿Cuánto es?"));
    await user.type(screen.getByLabelText("¿Cuánto es?"), "40.000");
    await user.click(screen.getByRole("button", { name: "Guardar" }));
    expect(await screen.findByText("Listo, guardado")).toBeInTheDocument();
    await user.click(await screen.findByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(llamadas(fetchMock, "PUT")).toHaveLength(2));
    expect(llamadas(fetchMock, "PUT")[1].body).toEqual({ fecha: "2026-12-09", monto: 31200, pagado: false, noSePaga: false });
  });

  it("«Cancelar» cierra sin guardar", async () => {
    const { fetchMock, onClose, user } = renderEditor(METROGAS_ANOTADO);
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onClose).toHaveBeenCalled();
    expect(llamadas(fetchMock, "PUT")).toHaveLength(0);
  });

  it("dos clics seguidos guardan una sola vez", async () => {
    const { fetchMock, user } = renderEditor(METROGAS_ANOTADO);
    await user.dblClick(screen.getByRole("button", { name: "Guardar" }));
    await waitFor(() => expect(llamadas(fetchMock, "PUT")).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(llamadas(fetchMock, "PUT")).toHaveLength(1);
  });
});
