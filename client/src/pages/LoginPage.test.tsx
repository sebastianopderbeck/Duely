import { describe, expect, it } from "vitest";
import { screen } from "@testing-library/react";
import { renderWithProviders } from "../testing/renderWithProviders.js";
import { LoginPage } from "./LoginPage.js";

describe("LoginPage", () => {
  it("el botón grande entra con Google", () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByRole("link", { name: "Entrar con Google" })).toHaveAttribute("href", "/api/auth/google");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it.each([
    ["no-autorizado", "Ese mail no tiene permiso para entrar."],
    ["login-fallido", "No se pudo entrar con Google. Probá de nuevo."],
  ])("con ?error=%s avisa «%s»", (codigo, mensaje) => {
    renderWithProviders(<LoginPage />, { route: `/?error=${codigo}` });
    expect(screen.getByRole("alert")).toHaveTextContent(mensaje);
  });

  it("ignora un código de error desconocido", () => {
    renderWithProviders(<LoginPage />, { route: "/?error=otra-cosa" });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
