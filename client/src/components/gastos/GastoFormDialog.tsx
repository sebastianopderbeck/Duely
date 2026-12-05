import { useId, type FormEvent } from "react";
import { Alert, Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from "@mui/material";
import type { GastoDTO, ItemListaDTO, Mes } from "@vencimientos/shared";
import { tituloFormulario } from "../../domain/misGastos.js";
import { OPCIONES_FRECUENCIA, OPCIONES_MONEDA, OPCIONES_TERMINA, aniosParaElegir } from "../../domain/opcionesGasto.js";
import { useEnfocarAlMontar } from "../../hooks/useEnfocarAlMontar.js";
import { useGastoForm } from "../../hooks/useGastoForm.js";
import { useUltimoValor } from "../../hooks/useUltimoValor.js";
import { ElegirMes } from "./ElegirMes.js";
import { ElegirUno } from "./ElegirUno.js";
import { ESTILO_PREGUNTA } from "./estilos.js";

export interface Formulario {
  gasto: GastoDTO | null;
}

interface DatosDelFormulario {
  mesActual: Mes;
  tipos: ItemListaDTO[];
  medios: ItemListaDTO[];
  onClose: () => void;
}

interface ContenidoProps extends DatosDelFormulario {
  gasto: GastoDTO | null;
  idTitulo: string;
}

interface GastoFormDialogProps extends DatosDelFormulario {
  formulario: Formulario | null;
}

const CLAVE_NUEVO = "nuevo";
const ESTILO_CAMPO = { minHeight: 56, fontSize: 20 } as const;

const ContenidoDelFormulario = ({ gasto, mesActual, tipos, medios, idTitulo, onClose }: ContenidoProps) => {
  const { valores, errores, guardando, errorAlGuardar, cambiar, guardar } = useGastoForm({ gasto, mesActual, tipos, medios, onClose });
  const idNombre = useId();
  const idDia = useId();
  const campoNombre = useEnfocarAlMontar<HTMLInputElement>();
  const anios = aniosParaElegir(mesActual, [valores.desde, valores.hasta]);
  const enviarFormulario = (event: FormEvent) => {
    event.preventDefault();
    void guardar();
  };
  const aviso = errorAlGuardar === null ? null : <Alert severity="error">{errorAlGuardar}</Alert>;
  const hasta = valores.termina ? (
    <ElegirMes etiqueta="¿Hasta qué mes?" valor={valores.hasta} anios={anios} error={errores.get("hasta")} onCambiar={(mes) => cambiar("hasta", mes)} />
  ) : null;

  return (
    <Box component="form" onSubmit={enviarFormulario} noValidate sx={{ display: "flex", flexDirection: "column", minHeight: 0 }}>
      <DialogTitle id={idTitulo} sx={{ fontSize: 26, fontWeight: 700 }}>{tituloFormulario(gasto)}</DialogTitle>
      <DialogContent>
        <Stack spacing={3} sx={{ pt: 0.5 }}>
          {aviso}
          <Stack spacing={0.75}>
            <Typography component="label" htmlFor={idNombre} sx={ESTILO_PREGUNTA}>¿Cómo se llama?</Typography>
            <TextField
              id={idNombre}
              inputRef={campoNombre}
              value={valores.nombre}
              onChange={(event) => cambiar("nombre", event.target.value)}
              error={errores.has("nombre")}
              helperText={errores.get("nombre")}
              slotProps={{ htmlInput: { autoComplete: "off" }, input: { sx: ESTILO_CAMPO } }}
            />
          </Stack>
          <ElegirUno etiqueta="¿De qué tipo es?" opciones={tipos} valor={valores.tipoId} error={errores.get("tipoId")} onElegir={(id) => cambiar("tipoId", id)} />
          <ElegirUno etiqueta="¿Cómo se paga?" opciones={medios} valor={valores.medioId} error={errores.get("medioId")} onElegir={(id) => cambiar("medioId", id)} />
          <ElegirUno etiqueta="¿En qué moneda?" opciones={OPCIONES_MONEDA} valor={valores.moneda} onElegir={(id) => cambiar("moneda", id)} />
          <ElegirUno etiqueta="¿Cada cuánto se paga?" opciones={OPCIONES_FRECUENCIA} valor={valores.frecuencia} onElegir={(id) => cambiar("frecuencia", id)} />
          <Stack spacing={0.75}>
            <Typography component="label" htmlFor={idDia} sx={ESTILO_PREGUNTA}>¿Qué día suele vencer? (opcional)</Typography>
            <TextField
              id={idDia}
              value={valores.diaHabitual}
              onChange={(event) => cambiar("diaHabitual", event.target.value)}
              error={errores.has("diaHabitual")}
              helperText={errores.get("diaHabitual") ?? "Un número del 1 al 31"}
              slotProps={{ htmlInput: { inputMode: "numeric", autoComplete: "off" }, input: { sx: ESTILO_CAMPO }, formHelperText: { sx: { fontSize: "1rem", mx: 0 } } }}
              sx={{ maxWidth: 240 }}
            />
          </Stack>
          <ElegirMes etiqueta="¿Desde qué mes?" valor={valores.desde} anios={anios} error={errores.get("desde")} onCambiar={(mes) => cambiar("desde", mes)} />
          <ElegirUno
            etiqueta="¿Termina en algún mes?"
            opciones={OPCIONES_TERMINA}
            valor={valores.termina ? "si" : "no"}
            onElegir={(id) => cambiar("termina", id === "si")}
          />
          {hasta}
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button type="submit" variant="contained" size="large" disabled={guardando}>{guardando ? "Guardando…" : "Guardar"}</Button>
      </DialogActions>
    </Box>
  );
};

export const GastoFormDialog = ({ formulario, mesActual, tipos, medios, onClose }: GastoFormDialogProps) => {
  const mostrado = useUltimoValor(formulario);
  const idTitulo = useId();
  const contenido = mostrado === null ? null : (
    <ContenidoDelFormulario
      key={mostrado.gasto?.id ?? CLAVE_NUEVO}
      gasto={mostrado.gasto}
      mesActual={mesActual}
      tipos={tipos}
      medios={medios}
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
