import { useRef, useState } from "react";
import { motivoDelError } from "../domain/errores.js";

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
    } catch (error: unknown) {
      setErrorAlGuardar(motivoDelError(error));
    } finally {
      enviando.current = false;
      setGuardando(false);
    }
  };

  return { guardando, errorAlGuardar, enviar };
};
