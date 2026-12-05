import { useState } from "react";
import { Alert, Button, Stack, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { AnimatePresence, LayoutGroup } from "framer-motion";
import { useSearchParams } from "react-router-dom";
import { DadosDeBaja } from "../components/gastos/DadosDeBaja.js";
import { GastoFormDialog, type Formulario } from "../components/gastos/GastoFormDialog.js";
import { GastoItem } from "../components/gastos/GastoItem.js";
import { GrupoDeGastos } from "../components/gastos/GrupoDeGastos.js";
import { AGREGAR_GASTO, PARAMETRO_NUEVO, SIN_GASTOS_EN_LISTA, descripcionEnLista } from "../domain/misGastos.js";
import { CARGANDO, ERROR_CARGA } from "../domain/textos.js";
import { useAccionesDeGasto } from "../hooks/useAccionesDeGasto.js";
import { useMisGastos } from "../hooks/useMisGastos.js";

export const MisGastosPage = () => {
  const [parametros, setParametros] = useSearchParams();
  const [formulario, setFormulario] = useState<Formulario | null>(() => (parametros.has(PARAMETRO_NUEVO) ? { gasto: null } : null));
  const { isLoading, isError, mesActual, tipos, medios, activos, deBaja, sinGastos } = useMisGastos();
  const { darDeBaja, volverAPagar, borrar } = useAccionesDeGasto(mesActual);

  const cerrarFormulario = () => {
    setFormulario(null);
    if (parametros.has(PARAMETRO_NUEVO)) setParametros({}, { replace: true });
  };

  if (isLoading) return <Typography sx={{ fontSize: 22 }}>{CARGANDO}</Typography>;
  if (isError) return <Alert severity="error">{ERROR_CARGA}</Alert>;

  const grupos = activos.map(({ tipo, gastos }) => {
    const items = gastos.map((gasto) => (
      <GastoItem key={gasto.id} gasto={gasto} descripcion={descripcionEnLista(gasto, medios)}>
        <Button variant="outlined" onClick={() => setFormulario({ gasto })}>Cambiar</Button>
        <Button onClick={() => darDeBaja(gasto)}>Ya no lo pago</Button>
      </GastoItem>
    ));
    return <GrupoDeGastos key={tipo.id} titulo={tipo.nombre}>{items}</GrupoDeGastos>;
  });
  const vacio = sinGastos ? <Typography sx={{ fontSize: 22, py: 2 }}>{SIN_GASTOS_EN_LISTA}</Typography> : null;

  return (
    <>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={2} sx={{ mb: 2 }}>
        <Typography variant="h4" component="h1">Mis gastos</Typography>
        <Button variant="contained" size="large" startIcon={<AddRoundedIcon />} onClick={() => setFormulario({ gasto: null })}>
          {AGREGAR_GASTO}
        </Button>
      </Stack>
      {vacio}
      <LayoutGroup>
        <AnimatePresence initial={false}>{grupos}</AnimatePresence>
        <DadosDeBaja gastos={deBaja} medios={medios} onVolver={volverAPagar} onBorrar={borrar} />
      </LayoutGroup>
      <GastoFormDialog formulario={formulario} mesActual={mesActual} tipos={tipos} medios={medios} onClose={cerrarFormulario} />
    </>
  );
};
