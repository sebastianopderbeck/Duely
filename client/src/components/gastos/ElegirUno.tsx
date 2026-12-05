import { useId } from "react";
import { FormHelperText, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { usaBotones, type Opcion } from "../../domain/opcionesGasto.js";
import { ESTILO_AYUDA, ESTILO_BOTONES, ESTILO_PREGUNTA } from "./estilos.js";

interface ElegirUnoProps<T extends string> {
  etiqueta: string;
  opciones: Opcion<T>[];
  valor: T | "";
  error?: string;
  onElegir: (id: T) => void;
}

export const ElegirUno = <T extends string>({ etiqueta, opciones, valor, error, onElegir }: ElegirUnoProps<T>) => {
  const idEtiqueta = useId();
  const idError = useId();
  const descripcion = error ? idError : undefined;
  const elegirDeLista = (texto: string) => {
    const elegida = opciones.find(({ id }) => id === texto);
    if (elegida) onElegir(elegida.id);
  };
  const mensaje = error ? <FormHelperText id={idError} error sx={ESTILO_AYUDA}>{error}</FormHelperText> : null;
  const botones = opciones.map(({ id, nombre }) => <ToggleButton key={id} value={id}>{nombre}</ToggleButton>);
  const items = opciones.map(({ id, nombre }) => <option key={id} value={id}>{nombre}</option>);
  const control = usaBotones(opciones.length) ? (
    <ToggleButtonGroup
      exclusive
      value={valor}
      onChange={(_, elegido: T | null) => {
        if (elegido !== null) onElegir(elegido);
      }}
      aria-labelledby={idEtiqueta}
      aria-describedby={descripcion}
      sx={ESTILO_BOTONES}
    >
      {botones}
    </ToggleButtonGroup>
  ) : (
    <TextField
      select
      value={valor}
      onChange={(event) => elegirDeLista(event.target.value)}
      error={Boolean(error)}
      slotProps={{
        select: { native: true },
        htmlInput: { "aria-labelledby": idEtiqueta, "aria-describedby": descripcion },
        input: { sx: { minHeight: 56, fontSize: 20 } },
      }}
      sx={{ maxWidth: 360 }}
    >
      <option value="" disabled>Elegí uno</option>
      {items}
    </TextField>
  );
  return (
    <Stack spacing={0.75}>
      <Typography id={idEtiqueta} sx={ESTILO_PREGUNTA}>{etiqueta}</Typography>
      {control}
      {mensaje}
    </Stack>
  );
};
