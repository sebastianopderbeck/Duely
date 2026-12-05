import { useId } from "react";
import { FormHelperText, Stack, TextField, Typography } from "@mui/material";
import type { Mes } from "@vencimientos/shared";
import { MESES_PARA_ELEGIR, armarMes, partesDelMes } from "../../domain/opcionesGasto.js";
import { ESTILO_AYUDA, ESTILO_PREGUNTA } from "./estilos.js";

interface ElegirMesProps {
  etiqueta: string;
  valor: Mes;
  anios: number[];
  error?: string;
  onCambiar: (mes: Mes) => void;
}

const ESTILO_CAMPO = { minHeight: 56, fontSize: 20 } as const;

export const ElegirMes = ({ etiqueta, valor, anios, error, onCambiar }: ElegirMesProps) => {
  const idEtiqueta = useId();
  const idMes = useId();
  const idAnio = useId();
  const idError = useId();
  const { anio, mes } = partesDelMes(valor);
  const meses = MESES_PARA_ELEGIR.map(({ id, nombre }) => <option key={id} value={id}>{nombre}</option>);
  const opcionesDeAnio = anios.map((uno) => <option key={uno} value={String(uno)}>{uno}</option>);
  const mensaje = error ? <FormHelperText id={idError} error sx={ESTILO_AYUDA}>{error}</FormHelperText> : null;
  return (
    <Stack role="group" aria-labelledby={idEtiqueta} aria-describedby={error ? idError : undefined} spacing={1.25}>
      <Typography id={idEtiqueta} sx={ESTILO_PREGUNTA}>{etiqueta}</Typography>
      <Stack direction="row" spacing={1.5}>
        <TextField
          id={idMes}
          select
          label="Mes"
          value={mes}
          onChange={(event) => onCambiar(armarMes(anio, event.target.value))}
          error={Boolean(error)}
          slotProps={{ select: { native: true }, input: { sx: ESTILO_CAMPO } }}
          sx={{ minWidth: 200 }}
        >
          {meses}
        </TextField>
        <TextField
          id={idAnio}
          select
          label="Año"
          value={anio}
          onChange={(event) => onCambiar(armarMes(event.target.value, mes))}
          error={Boolean(error)}
          slotProps={{ select: { native: true }, input: { sx: ESTILO_CAMPO } }}
          sx={{ minWidth: 130 }}
        >
          {opcionesDeAnio}
        </TextField>
      </Stack>
      {mensaje}
    </Stack>
  );
};
