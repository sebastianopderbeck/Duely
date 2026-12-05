import { Stack, Typography } from "@mui/material";
import { resumirDeuda, type DeudaDTO } from "@vencimientos/shared";
import { etiquetaBarra, textoFalta, textoPagado, textoTotal } from "../../domain/deudas.js";
import { BarraDePago } from "./BarraDePago.js";

interface ResumenDeDeudaProps {
  deuda: DeudaDTO;
}

export const ResumenDeDeuda = ({ deuda }: ResumenDeDeudaProps) => {
  const { porcentaje } = resumirDeuda(deuda);
  return (
    <Stack spacing={1.25}>
      <Typography sx={{ fontSize: 22 }}>{textoTotal(deuda)}</Typography>
      <BarraDePago porcentaje={porcentaje} etiqueta={etiquetaBarra(deuda)} />
      <Stack direction="row" justifyContent="space-between" flexWrap="wrap" gap={1}>
        <Typography sx={{ fontSize: 20, color: "success.dark", fontWeight: 700 }}>{textoPagado(deuda)}</Typography>
        <Typography sx={{ fontSize: 20, fontWeight: 700 }}>{textoFalta(deuda)}</Typography>
      </Stack>
    </Stack>
  );
};
