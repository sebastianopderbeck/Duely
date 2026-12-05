import { afterEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ItemListaDTO } from "@vencimientos/shared";
import { AuthGate } from "../components/auth/AuthGate.js";
import { DATOS, rutasDelEscenario } from "../testing/escenarioDiciembre.js";
import { TIPO_CASA, TIPO_SEGUROS } from "../testing/fixtures.js";
import { renderWithProviders } from "../testing/renderWithProviders.js";
import { llamadas, respond, stubApi, type Handler } from "../testing/stubApi.js";
import { AjustesPage } from "./AjustesPage.js";

const IMPUESTOS: ItemListaDTO = { id: "tipo-impuestos", nombre: "Impuestos", orden: 1 };
const TIPOS_DE_AJUSTES: ItemListaDTO[] = [TIPO_CASA, IMPUESTOS, { ...TIPO_SEGUROS, orden: 2 }];

const tiposEnMemoria = (): [string, Handler][] => {
  let items = TIPOS_DE_AJUSTES;
  return [
    ["GET /api/tipos", () => respond(items)],
    ["PUT /api/tipos/orden", (body) => {
      const { ids } = body as { ids: string[] };
      items = ids.flatMap((id, orden) => items.filter((item) => item.id === id).map((item) => ({ ...item, orden })));
      return respond(items);
    }],
    ["POST /api/tipos", (body) => {
      const { nombre } = body as { nombre: string };
      const nuevo: ItemListaDTO = { id: "tipo-nuevo", nombre, orden: items.length };
      items = [...items, nuevo];
      return respond(nuevo, 201);
    }],
    ["DELETE /api/tipos/tipo-impuestos", () => {
      items = items.filter(({ id }) => id !== IMPUESTOS.id);
      return respond(null, 204);
    }],
  ];
};

const renderAjustes = async (extra: [string, Handler][] = []) => {
  const fetchMock = stubApi(rutasDelEscenario(DATOS, [...tiposEnMemoria(), ...extra]));
  renderWithProviders(<AuthGate><AjustesPage /></AuthGate>, { route: "/ajustes" });
  await screen.findByRole("heading", { level: 1, name: "Ajustes" });
  await screen.findByRole("listitem", { name: "Impuestos" });
  return fetchMock;
};

const seccion = (titulo: string): HTMLElement => screen.getByRole("region", { name: titulo });
const itemDe = (nombre: string): HTMLElement => screen.getByRole("listitem", { name: nombre });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("AjustesPage", () => {
  it("cada lista tiene sus ítems con botones y un campo para agregar", async () => {
    await renderAjustes();
    const tipos = seccion("Tipos de gasto");
    const items = within(tipos).getAllByRole("listitem");
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveAccessibleName("Casa");
    expect(items[2]).toHaveAccessibleName("Seguros");
    for (const boton of ["Cambiar nombre", "Subir", "Bajar", "Quitar"]) {
      expect(within(items[1]).getByRole("button", { name: boton })).toBeEnabled();
    }
    expect(within(items[0]).getByRole("button", { name: "Subir" })).toBeDisabled();
    expect(within(items[2]).getByRole("button", { name: "Bajar" })).toBeDisabled();
    expect(within(tipos).getByRole("textbox", { name: "¿Cuál querés agregar?" })).toBeInTheDocument();
    expect(within(tipos).getByRole("button", { name: "Agregar" })).toBeInTheDocument();
    const medios = within(seccion("Formas de pago")).getAllByRole("listitem");
    expect(medios[0]).toHaveAccessibleName("Visa 1234");
  });

  it("«Subir» manda el orden nuevo y la lista se reacomoda", async () => {
    const fetchMock = await renderAjustes();
    await userEvent.setup().click(within(itemDe("Seguros")).getByRole("button", { name: "Subir" }));
    await waitFor(() => expect(llamadas(fetchMock, "PUT")).toEqual([
      { metodo: "PUT", url: "/api/tipos/orden", body: { ids: ["tipo-casa", "tipo-seguros", "tipo-impuestos"] } },
    ]));
    await waitFor(() => expect(within(seccion("Tipos de gasto")).getAllByRole("listitem")[1]).toHaveAccessibleName("Seguros"));
  });

  it("no deja quitar uno que usa algún gasto", async () => {
    await renderAjustes([["DELETE /api/tipos/tipo-casa", () => respond({ error: "No se puede quitar: lo usa algún gasto." }, 409)]]);
    await userEvent.setup().click(within(itemDe("Casa")).getByRole("button", { name: "Quitar" }));
    expect(await screen.findByText("No se puede quitar: lo usa algún gasto.")).toBeInTheDocument();
    expect(itemDe("Casa")).toBeInTheDocument();
  });

  it("quitar uno libre avisa y «Deshacer» lo vuelve a crear en su lugar", async () => {
    const fetchMock = await renderAjustes();
    const user = userEvent.setup();
    await user.click(within(itemDe("Impuestos")).getByRole("button", { name: "Quitar" }));
    expect(await screen.findByText("Listo, Impuestos quedó quitado")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(llamadas(fetchMock, "PUT").map(({ body }) => body)).toEqual([{ ids: ["tipo-casa", "tipo-nuevo", "tipo-seguros"] }]));
    expect(llamadas(fetchMock, "POST")).toEqual([{ metodo: "POST", url: "/api/tipos", body: { nombre: "Impuestos" } }]);
    expect(llamadas(fetchMock, "DELETE").map(({ url }) => url)).toEqual(["/api/tipos/tipo-impuestos"]);
  });

  it("«Cambiar nombre» lo edita ahí mismo y avisa con «Deshacer»", async () => {
    const fetchMock = await renderAjustes([["PATCH /api/tipos/tipo-casa", (body) => respond({ ...TIPO_CASA, ...(body as object) })]]);
    const user = userEvent.setup();
    await user.click(within(itemDe("Casa")).getByRole("button", { name: "Cambiar nombre" }));
    const campo = within(itemDe("Casa")).getByRole("textbox", { name: "Nuevo nombre" });
    expect(campo).toHaveValue("Casa");
    expect(campo).toHaveFocus();
    await user.clear(campo);
    await user.type(campo, "Hogar{Enter}");
    await waitFor(() => expect(llamadas(fetchMock, "PATCH")).toEqual([{ metodo: "PATCH", url: "/api/tipos/tipo-casa", body: { nombre: "Hogar" } }]));
    expect(await screen.findByText("Listo, guardado")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Deshacer" }));
    await waitFor(() => expect(llamadas(fetchMock, "PATCH").map(({ body }) => body)).toEqual([{ nombre: "Hogar" }, { nombre: "Casa" }]));
  });

  it("«Agregar» pide un nombre que no esté y lo manda", async () => {
    const fetchMock = await renderAjustes();
    const user = userEvent.setup();
    const tipos = seccion("Tipos de gasto");
    const campo = within(tipos).getByRole("textbox", { name: "¿Cuál querés agregar?" });
    const agregar = within(tipos).getByRole("button", { name: "Agregar" });
    await user.click(agregar);
    expect(within(tipos).getByText("Escribí un nombre")).toBeInTheDocument();
    await user.type(campo, "seguros");
    await user.click(agregar);
    expect(within(tipos).getByText("Ya hay uno que se llama así")).toBeInTheDocument();
    await user.clear(campo);
    await user.type(campo, "Mascotas");
    await user.click(agregar);
    await waitFor(() => expect(llamadas(fetchMock, "POST")).toEqual([{ metodo: "POST", url: "/api/tipos", body: { nombre: "Mascotas" } }]));
    expect(await screen.findByText("Listo, Mascotas quedó agregado")).toBeInTheDocument();
    expect(campo).toHaveValue("");
  });

  it("«Salir» cierra la sesión y vuelve al login", async () => {
    const fetchMock = await renderAjustes([["POST /api/auth/logout", () => respond(null, 204)]]);
    expect(screen.getByText("Entraste con usuaria@test.dev")).toBeInTheDocument();
    await userEvent.setup().click(screen.getByRole("button", { name: "Salir" }));
    expect(await screen.findByRole("heading", { name: "¡Hola! Entrá con tu cuenta de Google." })).toBeInTheDocument();
    expect(llamadas(fetchMock, "POST").map(({ url }) => url)).toEqual(["/api/auth/logout"]);
  });
});
