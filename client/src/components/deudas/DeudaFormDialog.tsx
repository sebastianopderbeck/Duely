import { useId, type FormEvent } from "react";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from "@mui/material";
import { prefijoMoneda, type DeudaDTO } from "@vencimientos/shared";
import { PREGUNTA_MONEDA, PREGUNTA_PERSONA, PREGUNTA_TOTAL, textoMonedaFija, tituloDeudaForm } from "../../domain/deudas.js";
import { OPCIONES_MONEDA } from "../../domain/opcionesGasto.js";
import { useDeudaForm } from "../../hooks/useDeudaForm.js";
import { useEnfocarAlMontar } from "../../hooks/useEnfocarAlMontar.js";
import { useUltimoValor } from "../../hooks/useUltimoValor.js";
import { ElegirUno } from "../gastos/ElegirUno.js";
import { ESTILO_AYUDA, ESTILO_PREGUNTA } from "../gastos/estilos.js";
import { CampoDeMonto } from "./CampoDeMonto.js";

export interface FormularioDeuda {
  deuda: DeudaDTO | null;
}

interface ContenidoProps {
  deuda: DeudaDTO | null;
  idTitulo: string;
  onClose: () => void;
}

interface DeudaFormDialogProps {
  formulario: FormularioDeuda | null;
  onClose: () => void;
}

const CLAVE_NUEVA = "nueva";

const ContenidoDeDeuda = ({ deuda, idTitulo, onClose }: ContenidoProps) => {
  const { valores, errores, guardando, errorAlGuardar, puedeCambiarMoneda, cambiar, guardar } = useDeudaForm({ deuda, onClose });
  const idPersona = useId();
  const campoPersona = useEnfocarAlMontar<HTMLInputElement>();
  const enviarFormulario = (event: FormEvent) => {
    event.preventDefault();
    void guardar();
  };
  const aviso = errorAlGuardar === null ? null : <Alert severity="error">{errorAlGuardar}</Alert>;
  const moneda = puedeCambiarMoneda ? (
    <ElegirUno etiqueta={PREGUNTA_MONEDA} opciones={OPCIONES_MONEDA} valor={valores.moneda} onElegir={(elegida) => cambiar("moneda", elegida)} />
  ) : (
    <Typography sx={{ fontSize: 20 }}>{textoMonedaFija(valores.moneda)}</Typography>
  );

  return (
    <Box component="form" onSubmit={enviarFormulario} noValidate sx={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
      <DialogTitle id={idTitulo} sx={{ fontSize: 26, fontWeight: 700 }}>{tituloDeudaForm(deuda)}</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ pt: 0.5 }}>
          {aviso}
          <Stack spacing={0.75}>
            <Typography component="label" htmlFor={idPersona} sx={ESTILO_PREGUNTA}>{PREGUNTA_PERSONA}</Typography>
            <TextField
              id={idPersona}
              inputRef={campoPersona}
              value={valores.persona}
              onChange={(event) => cambiar("persona", event.target.value)}
              error={errores.has("persona")}
              helperText={errores.get("persona")}
              slotProps={{ htmlInput: { autoComplete: "off" }, input: { sx: { minHeight: 56, fontSize: 20 } }, formHelperText: { sx: ESTILO_AYUDA } }}
            />
          </Stack>
          {moneda}
          <CampoDeMonto
            etiqueta={PREGUNTA_TOTAL}
            prefijo={prefijoMoneda(valores.moneda)}
            valor={valores.total}
            error={errores.get("total")}
            onCambiar={(texto) => cambiar("total", texto)}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button type="submit" variant="contained" size="large" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</Button>
      </DialogActions>
    </Box>
  );
};

export const DeudaFormDialog = ({ formulario, onClose }: DeudaFormDialogProps) => {
  const mostrado = useUltimoValor(formulario);
  const idTitulo = useId();
  const contenido = mostrado === null ? null : (
    <ContenidoDeDeuda key={mostrado.deuda?.id ?? CLAVE_NUEVA} deuda={mostrado.deuda} idTitulo={idTitulo} onClose={onClose} />
  );
  return (
    <Dialog open={formulario !== null} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby={idTitulo}>
      {contenido}
    </Dialog>
  );
};
