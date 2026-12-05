import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../testing/renderWithProviders.js";
import { SelectorDeFecha } from "./SelectorDeFecha.js";

const HOY = "2026-12-05";

const renderSelector = (valor = "2026-12-09") => {
  const onCambiar = vi.fn();
  renderWithProviders(<SelectorDeFecha etiqueta="¿Qué día vence?" valor={valor} hoy={HOY} onCambiar={onCambiar} />);
  return { onCambiar, user: userEvent.setup() };
};

const abrir = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByRole("button", { name: "¿Qué día vence? miércoles 9 de diciembre" }));
  return screen.findByRole("dialog", { name: "Elegí el día" });
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-05T15:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("SelectorDeFecha", () => {
  it("muestra la fecha en palabras y abre un calendario en español", async () => {
    const { user } = renderSelector();
    const boton = screen.getByRole("button", { name: "¿Qué día vence? miércoles 9 de diciembre" });
    expect(boton).toHaveAttribute("aria-haspopup", "dialog");
    expect(boton).toHaveAttribute("aria-expanded", "false");
    const calendario = await abrir(user);
    expect(within(calendario).getByText("diciembre 2026")).toBeInTheDocument();
    expect(within(calendario).getByRole("gridcell", { name: "9" })).toHaveAttribute("aria-selected", "true");
    expect(within(calendario).getByRole("button", { name: "Hoy" })).toBeInTheDocument();
  });

  it("elegir un día lo avisa y cierra", async () => {
    const { onCambiar, user } = renderSelector();
    const calendario = await abrir(user);
    await user.click(within(calendario).getByRole("gridcell", { name: "20" }));
    expect(onCambiar).toHaveBeenCalledWith("2026-12-20");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Elegí el día" })).not.toBeInTheDocument());
  });

  it("«Hoy» elige el día de hoy", async () => {
    const { onCambiar, user } = renderSelector();
    const calendario = await abrir(user);
    await user.click(within(calendario).getByRole("button", { name: "Hoy" }));
    expect(onCambiar).toHaveBeenCalledWith(HOY);
  });

  it("se puede pasar al mes siguiente", async () => {
    const { onCambiar, user } = renderSelector();
    const calendario = await abrir(user);
    await user.click(within(calendario).getByRole("button", { name: "Mes siguiente" }));
    expect(await within(calendario).findByText("enero 2027")).toBeInTheDocument();
    await waitFor(() => expect(within(calendario).getAllByRole("gridcell", { name: "10" })).toHaveLength(1));
    await user.click(within(calendario).getByRole("gridcell", { name: "10" }));
    expect(onCambiar).toHaveBeenCalledWith("2027-01-10");
  });

  it("al abrir, el foco queda en el día elegido y se elige con el teclado", async () => {
    const { onCambiar, user } = renderSelector();
    const calendario = await abrir(user);
    await waitFor(() => expect(within(calendario).getByRole("gridcell", { name: "9" })).toHaveFocus());
    await user.keyboard("{ArrowRight}{Enter}");
    expect(onCambiar).toHaveBeenCalledWith("2026-12-10");
  });

  it("Escape cierra sin cambiar nada", async () => {
    const { onCambiar, user } = renderSelector();
    await abrir(user);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Elegí el día" })).not.toBeInTheDocument());
    expect(onCambiar).not.toHaveBeenCalled();
  });
});
