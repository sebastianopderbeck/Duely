import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AHORA, rutasDelEscenario } from "../testing/escenarioDiciembre.js";
import { renderWithProviders } from "../testing/renderWithProviders.js";
import { stubApi } from "../testing/stubApi.js";
import { PlanillaPage } from "./PlanillaPage.js";

const MESES = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

const renderPlanilla = async () => {
  stubApi(rutasDelEscenario());
  renderWithProviders(<PlanillaPage />, { route: "/planilla" });
  await screen.findByRole("heading", { level: 1, name: "Planilla 2026" });
};

const filaDe = (nombre: string): HTMLElement => {
  const encabezado = screen.getByRole("rowheader", { name: nombre });
  const fila = encabezado.closest("tr");
  if (!fila) throw new Error(`Sin fila para ${nombre}`);
  return fila;
};

const celdasDe = (nombre: string): string[] => within(filaDe(nombre)).getAllByRole("cell").map(({ textContent }) => textContent ?? "");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(AHORA);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("PlanillaPage", () => {
  it("muestra el año con flechas y los doce meses", async () => {
    await renderPlanilla();
    expect(screen.getByRole("button", { name: "← 2025" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2027 →" })).toBeInTheDocument();
    const columnas = screen.getAllByRole("columnheader").map(({ textContent }) => textContent);
    expect(columnas).toEqual(["Gasto", ...MESES]);
  });

  it("agrupa por medio de pago con su total y el total del mes al final", async () => {
    await renderPlanilla();
    const encabezados = screen.getAllByRole("rowheader").map(({ textContent }) => textContent);
    expect(encabezados).toEqual([
      "Visa 1234", "Metrogas", "Netflix", "Seguro camioneta", "Total Visa 1234",
      "Transferencia", "Aysa", "Edenor", "Telecentro", "Total Transferencia",
      "Total del mes",
    ]);
    expect(celdasDe("Total Visa 1234")[11]).toBe("≈ $ 131.200");
    expect(celdasDe("Total Transferencia")[11]).toBe("$ 15.000");
    expect(celdasDe("Total del mes")[11]).toBe("≈ $ 146.200");
    expect(celdasDe("Total del mes")[9]).toBe("$ 132.000");
    expect(celdasDe("Total del mes")[0]).toBe("—");
  });

  it("cada celda se ve según su estado", async () => {
    await renderPlanilla();
    const netflix = screen.getByRole("button", { name: /^Netflix, diciembre/ });
    expect(netflix).toHaveAccessibleName("Netflix, diciembre: $ 8.000, 2 de dic., pagado");
    expect(screen.getByRole("button", { name: /^Seguro camioneta, diciembre/ })).toHaveTextContent("⚠ $ 92.000");
    expect(screen.getByRole("button", { name: /^Seguro camioneta, diciembre/ }).getAttribute("aria-label")).toMatch(/sugerido$/);
    expect(screen.getByRole("button", { name: /^Edenor, noviembre/ }).getAttribute("aria-label")).toMatch(/venció$/);
    expect(screen.getByRole("button", { name: /^Edenor, diciembre/ })).toHaveTextContent("Falta el monto");
    expect(celdasDe("Metrogas")[9]).toBe("—");
  });

  it("clic en una celda con vencimiento abre el editor; en «—» no pasa nada", async () => {
    await renderPlanilla();
    const user = userEvent.setup();
    await user.click(within(filaDe("Metrogas")).getAllByRole("cell")[9]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /^Metrogas, diciembre/ }));
    expect(await screen.findByRole("dialog", { name: "Metrogas · diciembre" })).toBeInTheDocument();
  });

  it("las flechas cambian de año", async () => {
    await renderPlanilla();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "2027 →" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Planilla 2027" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Seguro camioneta, enero de 2027/ })).toHaveTextContent("⚠ $ 92.000");
    expect(screen.getByRole("button", { name: "Metrogas, enero de 2027: todavía no" })).toHaveTextContent("");
    await user.click(screen.getByRole("button", { name: "← 2026" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Planilla 2026" })).toBeInTheDocument();
  });

  it("un año sin vencimientos lo dice", async () => {
    await renderPlanilla();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "← 2025" }));
    expect(await screen.findByRole("heading", { level: 1, name: "Planilla 2025" })).toBeInTheDocument();
    expect(screen.getByText("No hay vencimientos en 2025.")).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("los filtros funcionan igual que en «Lo que viene»", async () => {
    await renderPlanilla();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Seguros" }));
    await waitFor(() => expect(screen.queryByRole("rowheader", { name: "Metrogas" })).not.toBeInTheDocument());
    expect(screen.getByRole("rowheader", { name: "Seguro camioneta" })).toBeInTheDocument();
    expect(screen.getByText("Mostrando solo Seguros")).toBeInTheDocument();
    expect(celdasDe("Total del mes")[11]).toBe("≈ $ 92.000");
  });
});
