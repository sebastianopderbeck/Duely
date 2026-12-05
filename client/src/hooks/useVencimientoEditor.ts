import { useRef, useState } from "react";
import { hoyEnArgentina, type VencimientoInput, type VencimientoVista } from "@vencimientos/shared";
import { useGuardarVencimiento } from "../api/hooks.js";
import { useUndoToast } from "../components/undo/useUndoToast.js";
import { ERROR_GUARDAR, GUARDADO, mensajeDespintado, mensajePagado } from "../domain/textos.js";
import {
  aVencimientoInput, inputDeAnotado, validarVencimiento, valoresDelVencimiento,
  type CambiosDeEstado, type VencimientoFormValues,
} from "../domain/vencimientoForm.js";

export interface EditorDeVencimiento {
  valores: VencimientoFormValues;
  errores: Map<keyof VencimientoFormValues, string>;
  cambiar: (campo: keyof VencimientoFormValues, valor: string) => void;
  guardar: () => void;
  pagar: () => void;
  despintar: () => void;
  marcarNoSePaga: () => void;
  marcarSiSePaga: () => void;
  confirmarMonto: () => void;
}

const SIN_ERRORES = new Map<keyof VencimientoFormValues, string>();
const PENDIENTE: CambiosDeEstado = { pagado: false, noSePaga: false };

export const useVencimientoEditor = (vista: VencimientoVista, onClose: () => void): EditorDeVencimiento => {
  const [valores, setValores] = useState(() => valoresDelVencimiento(vista));
  const [errores, setErrores] = useState(SIN_ERRORES);
  const enviado = useRef(false);
  const { mutateAsync } = useGuardarVencimiento();
  const { avisar, avisarError } = useUndoToast();
  const hoy = hoyEnArgentina(new Date());
  const destino = { gastoId: vista.gasto.id, mes: vista.mes };

  const deshacer = () => {
    mutateAsync({ ...destino, input: inputDeAnotado(vista.anotado) }).catch(() => avisarError(ERROR_GUARDAR));
  };

  const enviar = (input: VencimientoInput, mensaje: string) => {
    if (enviado.current) return;
    enviado.current = true;
    onClose();
    mutateAsync({ ...destino, input })
      .then(() => avisar(mensaje, deshacer))
      .catch(() => avisarError(ERROR_GUARDAR));
  };

  const validarYEnviar = (cambios: CambiosDeEstado, mensaje: string) => {
    const encontrados = validarVencimiento(valores, { pagado: cambios.pagado });
    setErrores(encontrados);
    if (encontrados.size === 0) enviar(aVencimientoInput(valores, vista, cambios), mensaje);
  };

  return {
    valores,
    errores,
    cambiar: (campo, valor) => setValores((actuales) => ({ ...actuales, [campo]: valor })),
    guardar: () => validarYEnviar({ pagado: vista.pagado, noSePaga: false }, GUARDADO),
    pagar: () => validarYEnviar({ pagado: true, noSePaga: false }, mensajePagado(vista, hoy)),
    despintar: () => validarYEnviar(PENDIENTE, mensajeDespintado(vista, hoy)),
    marcarNoSePaga: () => enviar(aVencimientoInput(valores, vista, { pagado: false, noSePaga: true }), GUARDADO),
    marcarSiSePaga: () => validarYEnviar(PENDIENTE, GUARDADO),
    confirmarMonto: () => validarYEnviar(PENDIENTE, GUARDADO),
  };
};
