import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SIN_GASTOS } from "../domain/textos.js";
import { AHORA, DATOS, EDENOR, rutasDelEscenario } from "../testing/escenarioDiciembre.js";
import { renderWithProviders } from "../testing/renderWithProviders.js";
import { stubApi } from "../testing/stubApi.js";
import { ResumenPage } from "./ResumenPage.js";

const renderPagina = (datos = DATOS) => {
  stubApi(rutasDelEscenario(datos));
  renderWithProviders(<ResumenPage />);
};

const region = (nombre: string) => screen.getByRole("region", { name: nombre });

const conEdenorDeNoviembrePagado = {
  ...DATOS,
  anotados: DATOS.anotados.map((item) =>
    item.gastoId === EDENOR.id && item.mes === "2026-11" ? { ...item, pagado: true, pagadoEn: "2026-11-20T12:00:00.000Z" } : item),
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(AHORA);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("ResumenPage", () => {
  it("dice cuánto queda por pagar en el mes", async () => {
    renderPagina();
    expect(await screen.findByRole("heading", { level: 1, name: "¡Hola, Usuaria!" })).toBeInTheDocument();
    const tarjeta = region("Te queda pagar en diciembre");
    expect(tarjeta).toHaveTextContent("$ 138.200");
    expect(tarjeta).toHaveTextContent("≈ incluye 1 monto sugerido");
    expect(tarjeta).toHaveTextContent("Faltan anotar 2 montos");
    expect(tarjeta).toHaveTextContent("Ya pagaste $ 8.000 de $ 146.200");
    expect(tarjeta).toHaveTextContent("5 % pagado");
    expect(within(tarjeta).getByRole("progressbar")).toHaveAttribute("aria-valuenow", "5");
  });

  it("muestra los tres avisos con su botón a Lo que viene", async () => {
    renderPagina();
    await screen.findByRole("heading", { level: 1 });
    const vencido = region("Ya venció");
    expect(vencido).toHaveTextContent("$ 48.300");
    expect(vencido).toHaveTextContent("Edenor de noviembre");
    expect(within(vencido).getByRole("link", { name: "Ver cuáles" })).toHaveAttribute("href", "/lo-que-viene");
    const estaSemana = region("Esta semana vencen");
    expect(estaSemana).toHaveTextContent("3 gastos");
    expect(estaSemana).toHaveTextContent("$ 46.200 y 1 sin monto");
    const faltaMonto = region("Falta anotar");
    expect(faltaMonto).toHaveTextContent("2 montos");
    expect(faltaMonto).toHaveTextContent("Aysa y Edenor");
    expect(within(faltaMonto).getByRole("link", { name: "Anotarlos" })).toHaveAttribute("href", "/lo-que-viene");
  });

  it("un aviso sin nada lo dice tranquilo", async () => {
    renderPagina(conEdenorDeNoviembrePagado);
    await screen.findByRole("heading", { level: 1 });
    const vencido = region("Ya venció");
    expect(vencido).toHaveTextContent("No tenés nada vencido");
    expect(within(vencido).queryByRole("link")).not.toBeInTheDocument();
  });

  it("el calendario pone cada gasto en su día y lo abre", async () => {
    renderPagina();
    const user = userEvent.setup();
    await screen.findByRole("heading", { level: 1 });
    const calendario = region("Diciembre, día por día");
    const metrogas = within(calendario).getByRole("button", { name: "Metrogas, diciembre: $ 31.200, 9 de dic." });
    expect(within(metrogas).getByText("Metrogas")).toHaveStyle({ fontSize: "18px" });
    expect(within(metrogas).getByText("$ 31.200")).toHaveStyle({ fontSize: "18px" });
    await user.click(within(calendario).getByRole("button", { name: "Metrogas, diciembre: $ 31.200, 9 de dic." }));
    expect(await screen.findByRole("dialog", { name: "Metrogas · diciembre" })).toBeInTheDocument();
  });

  it("reparte la plata por tipo de mayor a menor", async () => {
    renderPagina();
    await screen.findByRole("heading", { level: 1 });
    const reparto = region("¿En qué se va la plata de diciembre?");
    const partes = within(reparto).getAllByRole("listitem");
    expect(partes.map((parte) => parte.getAttribute("aria-label"))).toEqual(["Seguros", "Casa", "Suscripciones"]);
    expect(partes[0]).toHaveTextContent("≈ $ 92.000");
    expect(partes[0]).toHaveTextContent("63 %");
    expect(partes[1]).toHaveTextContent("$ 46.200");
    expect(partes[1]).toHaveTextContent("32 %");
    expect(partes[2]).toHaveTextContent("$ 8.000");
    expect(partes[2]).toHaveTextContent("5 %");
  });

  it("arranca en el mes de hoy, sin ofrecer volver", async () => {
    renderPagina();
    expect(await screen.findByRole("heading", { level: 2, name: "Diciembre 2026" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "← Noviembre" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Enero →" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Volver a/ })).not.toBeInTheDocument();
  });

  it("muestra un mes que ya pasó, sin los avisos de hoy", async () => {
    renderPagina();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "← Noviembre" }));
    expect(screen.getByRole("heading", { level: 2, name: "Noviembre 2026" })).toBeInTheDocument();
    const tarjeta = region("Te queda pagar en noviembre");
    await waitFor(() => expect(tarjeta).toHaveTextContent("$ 48.300"));
    expect(tarjeta).toHaveTextContent("Ya pagaste $ 92.000 de $ 140.300");
    const calendario = region("Noviembre, día por día");
    const edenor = within(calendario).getByRole("button", { name: /^Edenor, noviembre/ });
    expect(edenor).not.toHaveTextContent("de noviembre");
    expect(screen.queryByRole("region", { name: "Ya venció" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Esta semana vencen" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Falta anotar" })).not.toBeInTheDocument();
  });

  it("muestra un mes que viene", async () => {
    renderPagina();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Enero →" }));
    expect(screen.getByRole("heading", { level: 2, name: "Enero 2027" })).toBeInTheDocument();
    expect(region("Te queda pagar en enero")).toBeInTheDocument();
    const calendario = region("Enero, día por día");
    expect(within(calendario).getByRole("button", { name: /^Metrogas, enero/ })).toBeInTheDocument();
  });

  it("vuelve al mes de hoy con sus avisos", async () => {
    renderPagina();
    const user = userEvent.setup();
    await user.click(await screen.findByRole("button", { name: "Enero →" }));
    await user.click(screen.getByRole("button", { name: "Febrero →" }));
    await user.click(screen.getByRole("button", { name: "Volver a diciembre" }));
    expect(screen.getByRole("heading", { level: 2, name: "Diciembre 2026" })).toBeInTheDocument();
    await waitFor(() => expect(region("Te queda pagar en diciembre")).toHaveTextContent("$ 138.200"));
    expect(region("Ya venció")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Volver a/ })).not.toBeInTheDocument();
  });

  it("sin gastos invita a cargar uno", async () => {
    renderPagina({ ...DATOS, gastos: [] });
    expect(await screen.findByRole("heading", { name: SIN_GASTOS })).toBeInTheDocument();
  });
});
