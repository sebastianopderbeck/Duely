import { describe, expect, it, vi } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderWithProviders } from "../../testing/renderWithProviders.js";
import { ElegirUno } from "./ElegirUno.js";

const opciones = (cantidad: number) => Array.from({ length: cantidad }, (_, indice) => ({ id: `m${indice + 1}`, nombre: `Tarjeta ${indice + 1}` }));

describe("ElegirUno", () => {
  it("con hasta 6 opciones muestra botones y marca el elegido", async () => {
    const onElegir = vi.fn();
    renderWithProviders(<ElegirUno etiqueta="¿Cómo se paga?" opciones={opciones(6)} valor="m2" onElegir={onElegir} />);
    const grupo = screen.getByRole("group", { name: "¿Cómo se paga?" });
    expect(within(grupo).getByRole("button", { name: "Tarjeta 2" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.setup().click(within(grupo).getByRole("button", { name: "Tarjeta 5" }));
    expect(onElegir).toHaveBeenCalledWith("m5");
  });

  it("volver a tocar el elegido no lo deja vacío", async () => {
    const onElegir = vi.fn();
    renderWithProviders(<ElegirUno etiqueta="¿Cómo se paga?" opciones={opciones(3)} valor="m2" onElegir={onElegir} />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Tarjeta 2" }));
    expect(onElegir).not.toHaveBeenCalled();
  });

  it("con más de 6 opciones usa una lista", async () => {
    const onElegir = vi.fn();
    renderWithProviders(<ElegirUno etiqueta="¿Cómo se paga?" opciones={opciones(7)} valor="" error="Elegí cómo se paga" onElegir={onElegir} />);
    const lista = screen.getByRole("combobox", { name: "¿Cómo se paga?" });
    expect(lista).toHaveAccessibleDescription("Elegí cómo se paga");
    await userEvent.setup().selectOptions(lista, "Tarjeta 7");
    expect(onElegir).toHaveBeenCalledWith("m7");
  });
});
