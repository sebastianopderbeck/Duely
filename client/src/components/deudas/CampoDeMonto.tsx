import { useId, type Ref } from "react";
import { InputAdornment, Stack, TextField, Typography } from "@mui/material";
import { ESTILO_AYUDA, ESTILO_PREGUNTA } from "../gastos/estilos.js";

interface CampoDeMontoProps {
  etiqueta: string;
  prefijo: string;
  valor: string;
  error?: string;
  ayuda?: string | null;
  inputRef?: Ref<HTMLInputElement>;
  onCambiar: (texto: string) => void;
}

const ESTILO_CAMPO = { minHeight: 56, fontSize: 22, fontWeight: 700 } as const;

export const CampoDeMonto = ({ etiqueta, prefijo, valor, error, ayuda = null, inputRef, onCambiar }: CampoDeMontoProps) => {
  const id = useId();
  const textoDeAyuda = error ?? ayuda ?? undefined;
  return (
    <Stack spacing={0.75}>
      <Typography component="label" htmlFor={id} sx={ESTILO_PREGUNTA}>{etiqueta}</Typography>
      <TextField
        id={id}
        inputRef={inputRef}
        value={valor}
        onChange={(event) => onCambiar(event.target.value)}
        error={error !== undefined}
        helperText={textoDeAyuda}
        slotProps={{
          htmlInput: { inputMode: "decimal", autoComplete: "off" },
          input: { sx: ESTILO_CAMPO, startAdornment: <InputAdornment position="start">{prefijo}</InputAdornment> },
          formHelperText: { sx: ESTILO_AYUDA },
        }}
      />
    </Stack>
  );
};
