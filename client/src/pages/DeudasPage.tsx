import { useMemo, useState } from "react";
import { Alert, Box, Button, Stack, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { AnimatePresence, LayoutGroup } from "framer-motion";
import { hoyEnArgentina, separarDeudas, type DeudaDTO } from "@vencimientos/shared";
import { useDeudas } from "../api/hooks.js";
import { DeudaCard } from "../components/deudas/DeudaCard.js";
import { DeudaFormDialog, type FormularioDeuda } from "../components/deudas/DeudaFormDialog.js";
import { PagoFormDialog, type FormularioPago } from "../components/deudas/PagoFormDialog.js";
import { Saldadas } from "../components/deudas/Saldadas.js";
import { ESTILO_LISTA_DE_DEUDAS } from "../components/deudas/estilos.js";
import { AGREGAR_DEUDA, ERROR_CARGA_DEUDAS, TITULO_DEUDAS, encabezadoDeDeudas } from "../domain/deudas.js";
import { CARGANDO } from "../domain/textos.js";

const NINGUNA_DEUDA: DeudaDTO[] = [];

export const DeudasPage = () => {
  const { data: deudas = NINGUNA_DEUDA, isLoading, isError } = useDeudas();
  const [formularioDeuda, setFormularioDeuda] = useState<FormularioDeuda | null>(null);
  const [formularioPago, setFormularioPago] = useState<FormularioPago | null>(null);
  const { pendientes, saldadas } = useMemo(() => separarDeudas(deudas), [deudas]);
  const hoy = hoyEnArgentina(new Date());

  if (isLoading) return <Typography sx={{ fontSize: 22 }}>{CARGANDO}</Typography>;
  if (isError) return <Alert severity="error">{ERROR_CARGA_DEUDAS}</Alert>;

  const anotarPago = (deuda: DeudaDTO) => setFormularioPago({ deuda, pago: null });
  const tarjetas = pendientes.map((deuda) => <DeudaCard key={deuda.id} deuda={deuda} onAnotarPago={anotarPago} />);

  return (
    <>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 1 }}>
        <Typography variant="h4" component="h1">{TITULO_DEUDAS}</Typography>
        <Button variant="contained" size="large" startIcon={<AddRoundedIcon />} onClick={() => setFormularioDeuda({ deuda: null })}>
          {AGREGAR_DEUDA}
        </Button>
      </Stack>
      <Typography sx={{ fontSize: 22, mb: 3 }}>{encabezadoDeDeudas(deudas)}</Typography>
      <LayoutGroup>
        <Box component="ul" sx={ESTILO_LISTA_DE_DEUDAS}>
          <AnimatePresence initial={false}>{tarjetas}</AnimatePresence>
        </Box>
        <Saldadas deudas={saldadas} onAnotarPago={anotarPago} />
      </LayoutGroup>
      <DeudaFormDialog formulario={formularioDeuda} onClose={() => setFormularioDeuda(null)} />
      <PagoFormDialog formulario={formularioPago} hoy={hoy} onClose={() => setFormularioPago(null)} />
    </>
  );
};
