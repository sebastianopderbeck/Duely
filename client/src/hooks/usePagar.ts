import { useEffect, useRef, useState } from "react";
import { claveVencimiento, hoyEnArgentina, type VencimientoInput, type VencimientoVista } from "@vencimientos/shared";
import { useGuardarVencimiento } from "../api/hooks.js";
import { useUndoToast } from "../components/undo/useUndoToast.js";
import { inputDeAnotado, inputDespintado, inputPagado } from "../domain/vencimientoForm.js";
import { ERROR_GUARDAR, mensajeDespintado, mensajePagado } from "../domain/textos.js";

export const DURACION_FESTEJO_MS = 900;

export interface Pagar {
  pagar: (vista: VencimientoVista) => void;
  despintar: (vista: VencimientoVista) => void;
  enCurso: ReadonlySet<string>;
  celebrando: ReadonlyMap<string, VencimientoVista>;
}

const NINGUNA_CLAVE: ReadonlySet<string> = new Set();
const NINGUN_FESTEJO: ReadonlyMap<string, VencimientoVista> = new Map();

const conClave = (clave: string) => (claves: ReadonlySet<string>): ReadonlySet<string> => new Set([...claves, clave]);
const sinClave = (clave: string) => (claves: ReadonlySet<string>): ReadonlySet<string> =>
  new Set([...claves].filter((otra) => otra !== clave));
const conFestejo = (clave: string, vista: VencimientoVista) => (festejos: ReadonlyMap<string, VencimientoVista>) =>
  new Map([...festejos, [clave, vista]]);
const sinFestejo = (clave: string) => (festejos: ReadonlyMap<string, VencimientoVista>) =>
  new Map([...festejos].filter(([otra]) => otra !== clave));

export const usePagar = (): Pagar => {
  const { mutateAsync } = useGuardarVencimiento();
  const { avisar, avisarError } = useUndoToast();
  const [enCurso, setEnCurso] = useState(NINGUNA_CLAVE);
  const [celebrando, setCelebrando] = useState(NINGUN_FESTEJO);
  const pedidos = useRef(new Set<string>());
  const temporizadores = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    const pendientes = temporizadores.current;
    return () => pendientes.forEach(clearTimeout);
  }, []);

  const terminarFestejo = (clave: string) => {
    const temporizador = setTimeout(() => {
      temporizadores.current.delete(temporizador);
      setCelebrando(sinFestejo(clave));
    }, DURACION_FESTEJO_MS);
    temporizadores.current.add(temporizador);
  };

  const guardar = (vista: VencimientoVista, input: VencimientoInput, mensaje: string, festejar: boolean) => {
    const clave = claveVencimiento(vista.gasto.id, vista.mes);
    if (pedidos.current.has(clave)) return;
    pedidos.current.add(clave);
    setEnCurso(conClave(clave));
    if (festejar) setCelebrando(conFestejo(clave, vista));
    const destino = { gastoId: vista.gasto.id, mes: vista.mes };
    const deshacer = () => {
      mutateAsync({ ...destino, input: inputDeAnotado(vista.anotado) }).catch(() => avisarError(ERROR_GUARDAR));
    };
    mutateAsync({ ...destino, input })
      .then(() => {
        avisar(mensaje, deshacer);
        if (festejar) terminarFestejo(clave);
      })
      .catch(() => {
        setCelebrando(sinFestejo(clave));
        avisarError(ERROR_GUARDAR);
      })
      .finally(() => {
        pedidos.current.delete(clave);
        setEnCurso(sinClave(clave));
      });
  };

  const hoy = hoyEnArgentina(new Date());
  return {
    pagar: (vista) => guardar(vista, inputPagado(vista), mensajePagado(vista, hoy), true),
    despintar: (vista) => guardar(vista, inputDespintado(vista), mensajeDespintado(vista, hoy), false),
    enCurso,
    celebrando,
  };
};
