import { useRef, useState } from "react";
import type { ItemListaDTO } from "@vencimientos/shared";
import { validarNombreDeLista } from "../domain/listas.js";

export interface CampoDeNombreArgs {
  inicial: string;
  items: ItemListaDTO[];
  idPropio?: string | null;
  onGuardar: (nombre: string) => Promise<boolean>;
}

export interface CampoDeNombre {
  valor: string;
  error: string | null;
  cambiar: (valor: string) => void;
  enviar: () => Promise<boolean>;
}

export const useCampoDeNombre = ({ inicial, items, idPropio = null, onGuardar }: CampoDeNombreArgs): CampoDeNombre => {
  const [valor, setValor] = useState(inicial);
  const [error, setError] = useState<string | null>(null);
  const enviando = useRef(false);

  const cambiar = (nuevo: string) => {
    setValor(nuevo);
    setError(null);
  };

  const enviar = async (): Promise<boolean> => {
    if (enviando.current) return false;
    const encontrado = validarNombreDeLista(valor, items, idPropio);
    setError(encontrado);
    if (encontrado !== null) return false;
    enviando.current = true;
    const guardado = await onGuardar(valor.trim());
    enviando.current = false;
    if (guardado) setValor("");
    return guardado;
  };

  return { valor, error, cambiar, enviar };
};
