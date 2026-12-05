import { Box, Button, Stack, Typography } from "@mui/material";
import { pagosPorMes, type DeudaDTO, type Moneda, type PagoDTO } from "@vencimientos/shared";
import { SIN_PAGOS, etiquetaPago, textoPago, tituloMesDePagos } from "../../domain/deudas.js";
import { PALETA } from "../../theme.js";
import { ESTILO_LISTA } from "../gastos/GrupoDeGastos.js";

interface FilaDePagoProps {
  pago: PagoDTO;
  moneda: Moneda;
  onCambiar: (pago: PagoDTO) => void;
  onBorrar: (pago: PagoDTO) => void;
}

interface ListaDePagosProps {
  deuda: DeudaDTO;
  onCambiar: (pago: PagoDTO) => void;
  onBorrar: (pago: PagoDTO) => void;
}

const FilaDePago = ({ pago, moneda, onCambiar, onBorrar }: FilaDePagoProps) => {
  const { fecha, detalle, valor } = textoPago(pago, moneda);
  return (
    <Box component="li" aria-label={etiquetaPago(pago)} sx={{ listStyle: "none", borderBottom: `1px solid ${PALETA.borde}`, "&:last-of-type": { borderBottom: 0 } }}>
      <Stack direction="row" alignItems="center" flexWrap="wrap" gap={2} sx={{ px: 2.5, py: 1.75 }}>
        <Typography sx={{ fontSize: 20, fontWeight: 700, minWidth: 110 }}>{fecha}</Typography>
        <Typography sx={{ fontSize: 18, color: "text.secondary", flex: 1, minWidth: 200 }}>{detalle}</Typography>
        <Typography sx={{ fontSize: 22, fontWeight: 700, minWidth: 140, textAlign: "right" }}>{valor}</Typography>
        <Stack direction="row" gap={1}>
          <Button variant="outlined" onClick={() => onCambiar(pago)}>Cambiar</Button>
          <Button color="error" onClick={() => onBorrar(pago)}>Borrar</Button>
        </Stack>
      </Stack>
    </Box>
  );
};

export const ListaDePagos = ({ deuda, onCambiar, onBorrar }: ListaDePagosProps) => {
  const meses = pagosPorMes(deuda.pagos);

  if (meses.length === 0) return <Typography sx={{ fontSize: 20, py: 2 }}>{SIN_PAGOS}</Typography>;

  const secciones = meses.map(({ mes, pagos }) => {
    const filas = pagos.map((pago) => <FilaDePago key={pago.id} pago={pago} moneda={deuda.moneda} onCambiar={onCambiar} onBorrar={onBorrar} />);
    return (
      <Box component="section" key={mes}>
        <Typography component="h2" sx={{ fontSize: 20, fontWeight: 700, color: "text.secondary", mb: 1 }}>{tituloMesDePagos(mes)}</Typography>
        <Box component="ul" sx={ESTILO_LISTA}>{filas}</Box>
      </Box>
    );
  });

  return <Stack spacing={3}>{secciones}</Stack>;
};
