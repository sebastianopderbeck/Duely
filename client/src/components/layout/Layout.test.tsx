import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../../testing/renderWithProviders.js";
import { Layout } from "./Layout.js";

describe("Layout", () => {
  it("muestra las cuatro pestañas y marca la de la ruta actual", () => {
    renderWithProviders(<Layout><p>contenido</p></Layout>, { route: "/planilla" });
    const tabs = screen.getAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent)).toEqual(["Lo que viene", "Planilla", "Mis gastos", "Deudas"]);
    expect(screen.getByRole("tab", { name: "Planilla" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Lo que viene" })).toHaveAttribute("aria-selected", "false");
    expect(screen.getByText("contenido")).toBeInTheDocument();
  });

  it("las pestañas llevan a su pantalla", () => {
    renderWithProviders(<Layout><p>contenido</p></Layout>);
    expect(screen.getByRole("tab", { name: "Mis gastos" })).toHaveAttribute("href", "/gastos");
    expect(screen.getByRole("tab", { name: "Deudas" })).toHaveAttribute("href", "/deudas");
  });

  it("dentro de una deuda sigue marcada la pestaña Deudas", () => {
    renderWithProviders(<Layout><p>contenido</p></Layout>, { route: "/deudas/d-juan" });
    expect(screen.getByRole("tab", { name: "Deudas" })).toHaveAttribute("aria-selected", "true");
  });

  it("tiene un botón con texto para ir a Ajustes", () => {
    renderWithProviders(<Layout><p>contenido</p></Layout>, { route: "/ajustes" });
    expect(screen.getByRole("link", { name: "Ajustes" })).toHaveAttribute("href", "/ajustes");
    expect(screen.getByRole("tab", { name: "Lo que viene" })).toHaveAttribute("aria-selected", "false");
  });
});
