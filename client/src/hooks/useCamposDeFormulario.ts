import { useState, type Dispatch, type SetStateAction } from "react";

export interface CamposDeFormulario<V extends object> {
  valores: V;
  errores: Map<keyof V, string>;
  setErrores: Dispatch<SetStateAction<Map<keyof V, string>>>;
  cambiar: <K extends keyof V>(campo: K, valor: V[K]) => void;
}

const sinCampo = <V extends object>(errores: Map<keyof V, string>, campo: keyof V): Map<keyof V, string> => {
  if (!errores.has(campo)) return errores;
  const siguientes = new Map(errores);
  siguientes.delete(campo);
  return siguientes;
};

export const useCamposDeFormulario = <V extends object>(iniciales: () => V): CamposDeFormulario<V> => {
  const [valores, setValores] = useState(iniciales);
  const [errores, setErrores] = useState<Map<keyof V, string>>(() => new Map());
  const cambiar = <K extends keyof V>(campo: K, valor: V[K]) => {
    setValores((actuales) => ({ ...actuales, [campo]: valor }));
    setErrores((actuales) => sinCampo(actuales, campo));
  };
  return { valores, errores, setErrores, cambiar };
};
