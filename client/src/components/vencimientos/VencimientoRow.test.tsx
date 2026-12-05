import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { VencimientoVista } from "@vencimientos/shared";
import { AVISO_SUGERIDO } from "../../domain/textos.js";
import { MEDIOS, TIPOS, vista } from "../../testing/fixtures.js";
import { AYSA, EDENOR, HOY, SEGURO } from "../../testing/escenarioDiciembre.js";
import { renderWithProviders } from "../../testing/renderWithProviders.js";
import { VencimientoRow } from "./VencimientoRow.js";

const SUGERIDO = vista(SEGURO, "2026-12", "2026-12-15", { monto: 92000, montoSugerido: true, fechaSugerida: true, estado: "sugerido" });
const SIN_MONTO = vista(AYSA, "2026-12", "2026-12-11", { monto: null, fechaSugerida: true, estado: "faltaMonto" });
const ANOTADO = vista(EDENOR, "2026-11", "2026-11-20", { monto: 48300, vencido: true });

const renderFila = (fila: VencimientoVista, ocupado = false) => {
  const onPagar = vi.fn();
  const onAbrir = vi.fn();
  renderWithProviders(
    <ul>
      <VencimientoRow vista={fila} hoy={HOY} tipos={TIPOS} medios={MEDIOS} ocupado={ocupado} onPagar={onPagar} onAbrir={onAbrir} />
    </ul>,
  );
  return { onPagar, onAbrir };
};

describe("VencimientoRow", () => {
  it("muestra nombre, tipo y medio, fecha, monto y de qué mes es", () => {
    renderFila(ANOTADO);
    const fila = screen.getByRole("listitem", { name: "Edenor de noviembre" });
    expect(fila).toHaveTextContent("Casa · Transferencia");
    expect(fila).toHaveTextContent("20 de nov.");
    expect(fila).toHaveTextContent("$ 48.300");
  });

  it("un anotado se paga directo", async () => {
    const { onPagar } = renderFila(ANOTADO);
    await userEvent.click(screen.getByRole("button", { name: "Ya lo pagué" }));
    expect(onPagar).toHaveBeenCalledWith(ANOTADO);
  });

  it("un sugerido pregunta antes de pagar", async () => {
    const { onPagar } = renderFila(SUGERIDO);
    expect(screen.getByText(AVISO_SUGERIDO)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Ya lo pagué" }));
    expect(screen.getByText("¿Pagaste $ 92.000?")).toBeInTheDocument();
    expect(onPagar).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Sí" }));
    expect(onPagar).toHaveBeenCalledWith(SUGERIDO);
  });

  it("«Fue otro monto» abre el editor sin pagar", async () => {
    const { onPagar, onAbrir } = renderFila(SUGERIDO);
    await userEvent.click(screen.getByRole("button", { name: "Ya lo pagué" }));
    await userEvent.click(screen.getByRole("button", { name: "Fue otro monto" }));
    expect(onAbrir).toHaveBeenCalledWith(SUGERIDO);
    expect(onPagar).not.toHaveBeenCalled();
    expect(screen.queryByText("¿Pagaste $ 92.000?")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ya lo pagué" })).toBeInTheDocument();
  });

  it("sin monto pide anotarlo y abre el editor", async () => {
    const { onAbrir } = renderFila(SIN_MONTO);
    expect(screen.getByText("Falta el monto")).toBeInTheDocument();
    expect(screen.getByText("≈ 11 de dic.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Anotar monto" }));
    expect(onAbrir).toHaveBeenCalledWith(SIN_MONTO);
    expect(screen.queryByRole("button", { name: "Ya lo pagué" })).not.toBeInTheDocument();
  });

  it("tocar el nombre abre el editor", async () => {
    const { onAbrir, onPagar } = renderFila(ANOTADO);
    await userEvent.click(screen.getByText("Edenor"));
    expect(onAbrir).toHaveBeenCalledWith(ANOTADO);
    expect(onPagar).not.toHaveBeenCalled();
  });

  it("mientras guarda, el botón queda deshabilitado", () => {
    renderFila(ANOTADO, true);
    expect(screen.getByRole("button", { name: "Ya lo pagué" })).toBeDisabled();
  });
});
