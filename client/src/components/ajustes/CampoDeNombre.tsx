import { useId, type FormEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { Box, Stack, TextField, Typography } from "@mui/material";
import type { CampoDeNombre as Campo } from "../../hooks/useCampoDeNombre.js";
import { ESTILO_PREGUNTA } from "../gastos/estilos.js";

interface CampoDeNombreProps {
  etiqueta: string;
  campo: Campo;
  campoRef?: RefObject<HTMLInputElement>;
  onEnviado?: () => void;
  onEscape?: () => void;
  children: ReactNode;
}

export const CampoDeNombre = ({ etiqueta, campo, campoRef, onEnviado, onEscape, children }: CampoDeNombreProps) => {
  const idCampo = useId();
  const enviarFormulario = async (event: FormEvent) => {
    event.preventDefault();
    if (await campo.enviar()) onEnviado?.();
  };
  const alApretar = (event: KeyboardEvent) => {
    if (event.key === "Escape" && onEscape) onEscape();
  };
  return (
    <Box component="form" onSubmit={enviarFormulario} noValidate sx={{ flex: 1 }}>
      <Stack spacing={0.75}>
        <Typography component="label" htmlFor={idCampo} sx={ESTILO_PREGUNTA}>{etiqueta}</Typography>
        <Stack direction="row" alignItems="flex-start" flexWrap="wrap" gap={1}>
          <TextField
            id={idCampo}
            inputRef={campoRef}
            value={campo.valor}
            onChange={(event) => campo.cambiar(event.target.value)}
            onKeyDown={alApretar}
            error={campo.error !== null}
            helperText={campo.error}
            slotProps={{
              htmlInput: { autoComplete: "off" },
              input: { sx: { minHeight: 52, fontSize: 20 } },
              formHelperText: { sx: { fontSize: "1rem", mx: 0 } },
            }}
            sx={{ minWidth: 280, flex: 1, maxWidth: 420 }}
          />
          {children}
        </Stack>
      </Stack>
    </Box>
  );
};
