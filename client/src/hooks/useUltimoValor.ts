import { useState } from "react";

export const useUltimoValor = <T,>(valor: T | null): T | null => {
  const [ultimo, setUltimo] = useState<T | null>(valor);
  if (valor !== null && valor !== ultimo) setUltimo(valor);
  return valor ?? ultimo;
};
