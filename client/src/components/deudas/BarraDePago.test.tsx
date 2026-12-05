import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../testing/renderWithProviders.js";
import { PALETA } from "../../theme.js";
import { BarraDePago } from "./BarraDePago.js";

describe("BarraDePago", () => {
  it("sin pagos la barra igual se ve, con su borde", () => {
    renderWithProviders(<BarraDePago porcentaje={0} etiqueta="Juan ya te pagó el 0 %" />);
    const barra = screen.getByRole("progressbar", { name: "Juan ya te pagó el 0 %" });
    expect(barra).toHaveAttribute("aria-valuenow", "0");
    expect(barra).toHaveStyle({ border: `1px solid ${PALETA.textoSecundario}` });
  });
});
