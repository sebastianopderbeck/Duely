import { useId, type FormEvent } from "react";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography } from "@mui/material";
import { prefijoMoneda, ultimoCambio, type DeudaDTO, type IsoDate, type PagoDTO } from "@vencimientos/shared";
import { PREGUNTA_CAMBIO, PREGUNTA_FECHA_DE_PAGO, preguntaPesos, tituloPagoForm } from "../../domain/deudas.js";
import { textoEquivalente, textoUltimoCambio } from "../../domain/pagoForm.js";
import { useEnfocarAlMontar } from "../../hooks/useEnfocarAlMontar.js";
import { usePagoForm } from "../../hooks/usePagoForm.js";
import { useUltimoValor } from "../../hooks/useUltimoValor.js";
import { SelectorDeFecha } from "../fecha/SelectorDeFecha.js";
import { CampoDeMonto } from "./CampoDeMonto.js";

export interface FormularioPago {
  deuda: DeudaDTO;
  pago: PagoDTO | null;
}

interface ContenidoProps extends FormularioPago {
  hoy: IsoDate;
  idTitulo: string;
  onClose: () => void;
}

interface PagoFormDialogProps {
  formulario: FormularioPago | null;
  hoy: IsoDate;
  onClose: () => void;
}

const PESOS = prefijoMoneda("ARS");
const CLAVE_NUEVO = "nuevo";

const ContenidoDePago = ({ deuda, pago, hoy, idTitulo, onClose }: ContenidoProps) => {
  const { valores, errores, guardando, errorAlGuardar, cambiar, guardar } = usePagoForm({ deuda, pago, hoy, onClose });
  const campoPesos = useEnfocarAlMontar<HTMLInputElement>();
  const enviarFormulario = (event: FormEvent) => {
    event.preventDefault();
    void guardar();
  };
  const aviso = errorAlGuardar === null ? null : <Alert severity="error">{errorAlGuardar}</Alert>;
  const cambio = deuda.moneda === "USD" ? (
    <CampoDeMonto
      etiqueta={PREGUNTA_CAMBIO}
      prefijo={PESOS}
      valor={valores.cambio}
      error={errores.get("cambio")}
      ayuda={textoUltimoCambio(ultimoCambio(deuda))}
      onCambiar={(texto) => cambiar("cambio", texto)}
    />
  ) : null;

  return (
    <Box component="form" onSubmit={enviarFormulario} noValidate sx={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
      <DialogTitle id={idTitulo} sx={{ fontSize: 26, fontWeight: 700 }}>{tituloPagoForm(deuda, pago)}</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ pt: 0.5 }}>
          {aviso}
          <SelectorDeFecha etiqueta={PREGUNTA_FECHA_DE_PAGO} valor={valores.fecha} hoy={hoy} onCambiar={(fecha) => cambiar("fecha", fecha)} />
          <CampoDeMonto
            etiqueta={preguntaPesos(deuda.moneda)}
            prefijo={PESOS}
            valor={valores.pesos}
            error={errores.get("pesos")}
            inputRef={campoPesos}
            onCambiar={(texto) => cambiar("pesos", texto)}
          />
          {cambio}
          <Typography aria-live="polite" sx={{ fontSize: 24, fontWeight: 700, color: "success.dark", minHeight: 36 }}>
            {textoEquivalente(valores, deuda.moneda)}
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button type="submit" variant="contained" size="large" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</Button>
      </DialogActions>
    </Box>
  );
};

export const PagoFormDialog = ({ formulario, hoy, onClose }: PagoFormDialogProps) => {
  const mostrado = useUltimoValor(formulario);
  const idTitulo = useId();
  const contenido = mostrado === null ? null : (
    <ContenidoDePago
      key={`${mostrado.deuda.id}-${mostrado.pago?.id ?? CLAVE_NUEVO}`}
      deuda={mostrado.deuda}
      pago={mostrado.pago}
      hoy={hoy}
      idTitulo={idTitulo}
      onClose={onClose}
    />
  );
  return (
    <Dialog open={formulario !== null} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby={idTitulo}>
      {contenido}
    </Dialog>
  );
};
