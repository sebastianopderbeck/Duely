import { afterEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { onlineManager } from "@tanstack/react-query";
import type { MeDTO } from "@vencimientos/shared";
import { renderWithProviders } from "../../testing/renderWithProviders.js";
import { AuthGate } from "./AuthGate.js";

const ME: MeDTO = { email: "usuaria@test.dev", name: "Usuaria de Prueba" };
const SIN_SESION = { error: "Sesión vencida o inexistente" };

const respond = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const stubFetch = (handler: () => Response | Promise<Response>) => {
  vi.stubGlobal("fetch", vi.fn(async () => handler()));
};

afterEach(() => {
  vi.unstubAllGlobals();
  onlineManager.setOnline(true);
});

describe("AuthGate", () => {
  it("mientras averigua la sesión muestra que está cargando y no la app", () => {
    stubFetch(() => new Promise<Response>(() => undefined));
    renderWithProviders(<AuthGate><p>app</p></AuthGate>);
    expect(screen.getByRole("progressbar", { name: "Cargando" })).toBeInTheDocument();
    expect(screen.queryByText("app")).not.toBeInTheDocument();
  });

  it("sin sesión muestra la pantalla de login", async () => {
    stubFetch(() => respond(SIN_SESION, 401));
    renderWithProviders(<AuthGate><p>app</p></AuthGate>);
    expect(await screen.findByRole("link", { name: "Entrar con Google" })).toBeInTheDocument();
    expect(screen.queryByText("app")).not.toBeInTheDocument();
  });

  it("con sesión muestra la app", async () => {
    stubFetch(() => respond(ME));
    renderWithProviders(<AuthGate><p>app</p></AuthGate>);
    expect(await screen.findByText("app")).toBeInTheDocument();
  });

  it("si el server falla lo avisa con un mensaje claro", async () => {
    stubFetch(() => respond({ error: "Error interno" }, 500));
    renderWithProviders(<AuthGate><p>app</p></AuthGate>);
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo abrir la app. Revisá la conexión a internet y recargá la página.");
  });

  it("sin internet no se queda cargando: avisa que revise la conexión", async () => {
    onlineManager.setOnline(false);
    stubFetch(() => Promise.reject(new TypeError("Failed to fetch")));
    renderWithProviders(<AuthGate><p>app</p></AuthGate>);
    expect(await screen.findByRole("alert")).toHaveTextContent("No se pudo abrir la app. Revisá la conexión a internet y recargá la página.");
  });
});
