import { afterEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ThemeProvider } from "@mui/material";
import { theme } from "../../theme.js";
import { UndoToastProvider } from "./UndoToastProvider.js";
import { useUndoToast } from "./useUndoToast.js";

interface DisparadorProps {
  mensaje: string;
  deshacer?: () => void;
  error?: boolean;
}

const Disparador = ({ mensaje, deshacer, error = false }: DisparadorProps) => {
  const { avisar, avisarError } = useUndoToast();
  const disparar = () => (error ? avisarError(mensaje) : avisar(mensaje, deshacer));
  return <button type="button" onClick={disparar}>{`Disparar ${mensaje}`}</button>;
};

const renderConAvisos = (ui: JSX.Element) =>
  render(<ThemeProvider theme={theme}><UndoToastProvider>{ui}</UndoToastProvider></ThemeProvider>);

afterEach(() => {
  vi.useRealTimers();
});

describe("UndoToastProvider", () => {
  it("muestra el aviso y «Deshacer» llama a la función y lo cierra", async () => {
    const deshacer = vi.fn();
    const user = userEvent.setup();
    renderConAvisos(<Disparador mensaje="Listo, Metrogas quedó pagado" deshacer={deshacer} />);

    await user.click(screen.getByRole("button", { name: "Disparar Listo, Metrogas quedó pagado" }));
    expect(screen.getByText("Listo, Metrogas quedó pagado")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Deshacer" }));
    expect(deshacer).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByText("Listo, Metrogas quedó pagado")).not.toBeInTheDocument());
  });

  it("sin función para deshacer no muestra el botón", async () => {
    const user = userEvent.setup();
    renderConAvisos(<Disparador mensaje="Listo, guardado" />);
    await user.click(screen.getByRole("button", { name: "Disparar Listo, guardado" }));
    expect(screen.getByText("Listo, guardado")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Deshacer" })).not.toBeInTheDocument();
  });

  it("un error se anuncia como alerta", async () => {
    const user = userEvent.setup();
    renderConAvisos(<Disparador mensaje="No se pudo guardar." error />);
    await user.click(screen.getByRole("button", { name: "Disparar No se pudo guardar." }));
    expect(screen.getByRole("alert")).toHaveTextContent("No se pudo guardar.");
  });

  it("muestra un aviso a la vez: el nuevo reemplaza al anterior", async () => {
    const user = userEvent.setup();
    renderConAvisos(<><Disparador mensaje="Primero" /><Disparador mensaje="Segundo" /></>);
    await user.click(screen.getByRole("button", { name: "Disparar Primero" }));
    await user.click(screen.getByRole("button", { name: "Disparar Segundo" }));
    await waitFor(() => expect(screen.queryByText("Primero")).not.toBeInTheDocument());
    expect(screen.getByText("Segundo")).toBeInTheDocument();
  });

  it("se va solo a los 10 segundos, para que dé tiempo a encontrar «Deshacer»", () => {
    vi.useFakeTimers();
    renderConAvisos(<Disparador mensaje="Listo, guardado" />);
    act(() => screen.getByRole("button", { name: "Disparar Listo, guardado" }).click());
    act(() => vi.advanceTimersByTime(9900));
    expect(screen.getByText("Listo, guardado")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.queryByText("Listo, guardado")).not.toBeInTheDocument();
  });
});
