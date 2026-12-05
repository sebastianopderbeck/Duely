import { useId, type FormEvent } from "react";
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, InputAdornment, Stack, TextField, Typography,
} from "@mui/material";
import { claveVencimiento, hoyEnArgentina, prefijoMoneda, type VencimientoVista } from "@vencimientos/shared";
import { tituloEditor } from "../../domain/fila.js";
import { SelectorDeFecha } from "../fecha/SelectorDeFecha.js";
import { AVISO_NO_SE_PAGA, AVISO_SUGERIDO } from "../../domain/textos.js";
import { useUltimoValor } from "../../hooks/useUltimoValor.js";
import { useVencimientoEditor } from "../../hooks/useVencimientoEditor.js";
import { PALETA } from "../../theme.js";

const ALTO_DE_CAMPO = 56;

interface ContenidoProps {
  vista: VencimientoVista;
  idTitulo: string;
  onClose: () => void;
}

const ContenidoDelEditor = ({ vista, idTitulo, onClose }: ContenidoProps) => {
  const editor = useVencimientoEditor(vista, onClose);
  const hoy = hoyEnArgentina(new Date());
  const idMonto = useId();
  const sugerido = vista.montoSugerido && !vista.noSePaga;
  const enviarFormulario = (event: FormEvent) => {
    event.preventDefault();
    editor.guardar();
  };
  const avisoSugerido = sugerido ? (
    <Alert severity="warning" icon={false} sx={{ bgcolor: PALETA.fondoSugerencia, color: PALETA.textoSugerencia }}>{AVISO_SUGERIDO}</Alert>
  ) : null;
  const confirmarMonto = sugerido
    ? <Button variant="outlined" size="large" fullWidth onClick={editor.confirmarMonto}>Confirmar este monto</Button>
    : null;
  const botonDePago = vista.pagado
    ? <Button variant="outlined" size="large" fullWidth onClick={editor.despintar}>Despintar</Button>
    : <Button variant="contained" color="success" size="large" fullWidth onClick={editor.pagar}>Ya lo pagué</Button>;
  const campos = (
    <Stack spacing={2.5}>
      {avisoSugerido}
      <SelectorDeFecha
        etiqueta="¿Qué día vence?"
        valor={editor.valores.fecha}
        hoy={hoy}
        error={editor.errores.get("fecha")}
        onCambiar={(fecha) => editor.cambiar("fecha", fecha)}
      />
      <Stack spacing={0.75}>
        <Typography component="label" htmlFor={idMonto} sx={{ fontWeight: 700 }}>¿Cuánto es?</Typography>
        <TextField
          id={idMonto}
          value={editor.valores.monto}
          onChange={(event) => editor.cambiar("monto", event.target.value)}
          error={editor.errores.has("monto")}
          helperText={editor.errores.get("monto")}
          slotProps={{
            htmlInput: { inputMode: "decimal", autoComplete: "off" },
            input: {
              sx: { minHeight: ALTO_DE_CAMPO, fontSize: 22, fontWeight: 700 },
              startAdornment: <InputAdornment position="start">{prefijoMoneda(vista.gasto.moneda)}</InputAdornment>,
            },
          }}
        />
      </Stack>
      {botonDePago}
      {confirmarMonto}
      <Button variant="text" onClick={editor.marcarNoSePaga} sx={{ alignSelf: "flex-start" }}>Este mes no se paga</Button>
    </Stack>
  );
  const noSePaga = (
    <Stack spacing={2.5}>
      <Typography sx={{ fontSize: 20 }}>{AVISO_NO_SE_PAGA}</Typography>
      <Button variant="outlined" size="large" onClick={editor.marcarSiSePaga} sx={{ alignSelf: "flex-start" }}>Este mes sí se paga</Button>
    </Stack>
  );
  const acciones = vista.noSePaga
    ? <Button onClick={onClose}>Cancelar</Button>
    : <><Button onClick={onClose}>Cancelar</Button><Button type="submit" variant="contained" size="large">Guardar</Button></>;
  return (
    <form onSubmit={enviarFormulario} noValidate>
      <DialogTitle id={idTitulo} sx={{ fontSize: 26, fontWeight: 700 }}>{tituloEditor(vista, hoy)}</DialogTitle>
      <DialogContent>{vista.noSePaga ? noSePaga : campos}</DialogContent>
      <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>{acciones}</DialogActions>
    </form>
  );
};

interface EditorVencimientoProps {
  vista: VencimientoVista | null;
  onClose: () => void;
}

export const EditorVencimiento = ({ vista, onClose }: EditorVencimientoProps) => {
  const mostrada = useUltimoValor(vista);
  const idTitulo = useId();
  const contenido = mostrada === null ? null : (
    <ContenidoDelEditor key={claveVencimiento(mostrada.gasto.id, mostrada.mes)} vista={mostrada} idTitulo={idTitulo} onClose={onClose} />
  );
  return (
    <Dialog open={vista !== null} onClose={onClose} maxWidth="sm" fullWidth aria-labelledby={idTitulo}>
      {contenido}
    </Dialog>
  );
};
