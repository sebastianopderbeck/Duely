import { useState } from "react";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import { Link as RouterLink, useParams } from "react-router-dom";
import { deudaConId, hoyEnArgentina, type DeudaDTO } from "@vencimientos/shared";
import { useDeudas } from "../api/hooks.js";
import { DeudaFormDialog, type FormularioDeuda } from "../components/deudas/DeudaFormDialog.js";
import { ListaDePagos } from "../components/deudas/ListaDePagos.js";
import { PagoFormDialog, type FormularioPago } from "../components/deudas/PagoFormDialog.js";
import { ResumenDeDeuda } from "../components/deudas/ResumenDeDeuda.js";
import {
  ANOTAR_PAGO, BORRAR_DEUDA, CAMBIAR_DEUDA, DEUDA_NO_ENCONTRADA, ERROR_CARGA_DEUDAS, RUTA_DEUDAS, VOLVER_A_DEUDAS,
} from "../domain/deudas.js";
import { CARGANDO } from "../domain/textos.js";
import { useAccionesDeDeuda } from "../hooks/useAccionesDeDeuda.js";
import { PALETA } from "../theme.js";

const NINGUNA_DEUDA: DeudaDTO[] = [];

const VolverADeudas = () => (
  <Button component={RouterLink} to={RUTA_DEUDAS} startIcon={<ArrowBackRoundedIcon />} sx={{ alignSelf: "flex-start", fontSize: 18 }}>
    {VOLVER_A_DEUDAS}
  </Button>
);

export const DeudaPage = () => {
  const { id = "" } = useParams();
  const { data: deudas = NINGUNA_DEUDA, isLoading, isError } = useDeudas();
  const [formularioDeuda, setFormularioDeuda] = useState<FormularioDeuda | null>(null);
  const [formularioPago, setFormularioPago] = useState<FormularioPago | null>(null);
  const hoy = hoyEnArgentina(new Date());
  const { borrarPago, borrarDeuda } = useAccionesDeDeuda(hoy);
  const deuda = deudaConId(deudas, id);

  if (isLoading) return <Typography sx={{ fontSize: 22 }}>{CARGANDO}</Typography>;
  if (isError) return <Alert severity="error">{ERROR_CARGA_DEUDAS}</Alert>;
  if (deuda === null) {
    return (
      <Stack spacing={2}>
        <VolverADeudas />
        <Typography sx={{ fontSize: 22 }}>{DEUDA_NO_ENCONTRADA}</Typography>
      </Stack>
    );
  }

  return (
    <Stack spacing={3}>
      <VolverADeudas />
      <Typography variant="h4" component="h1">{deuda.persona}</Typography>
      <Box sx={{ p: 3, bgcolor: PALETA.papel, border: `1px solid ${PALETA.borde}`, borderRadius: 2 }}>
        <ResumenDeDeuda deuda={deuda} />
      </Box>
      <Stack direction="row" flexWrap="wrap" gap={1.5}>
        <Button variant="contained" size="large" onClick={() => setFormularioPago({ deuda, pago: null })}>{ANOTAR_PAGO}</Button>
        <Button variant="outlined" size="large" onClick={() => setFormularioDeuda({ deuda })}>{CAMBIAR_DEUDA}</Button>
        <Button color="error" size="large" onClick={() => borrarDeuda(deuda)}>{BORRAR_DEUDA}</Button>
      </Stack>
      <ListaDePagos deuda={deuda} onCambiar={(pago) => setFormularioPago({ deuda, pago })} onBorrar={(pago) => borrarPago(deuda, pago)} />
      <DeudaFormDialog formulario={formularioDeuda} onClose={() => setFormularioDeuda(null)} />
      <PagoFormDialog formulario={formularioPago} hoy={hoy} onClose={() => setFormularioPago(null)} />
    </Stack>
  );
};
