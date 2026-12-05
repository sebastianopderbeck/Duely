import { useRef, useState } from "react";
import { ERROR_GUARDAR } from "../domain/textos.js";

export interface EnvioDelFormulario {
  guardando: boolean;
  errorAlGuardar: string | null;
  enviar: (accion: () => Promise<void>) => Promise<void>;
}

export const useEnvioDelFormulario = (onClose: () => void): EnvioDelFormulario => {
  const [guardando, setGuardando] = useState(false);
  const [errorAlGuardar, setErrorAlGuardar] = useState<string | null>(null);
  const enviando = useRef(false);

  const enviar = async (accion: () => Promise<void>) => {
    if (enviando.current) return;
    enviando.current = true;
    setGuardando(true);
    setErrorAlGuardar(null);
    try {
      await accion();
      onClose();
    } catch {
      setErrorAlGuardar(ERROR_GUARDAR);
    } finally {
      enviando.current = false;
      setGuardando(false);
    }
  };

  return { guardando, errorAlGuardar, enviar };
};
