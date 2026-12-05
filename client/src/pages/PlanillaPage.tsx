import { useMemo, useState } from "react";
import { Alert, Button, Stack, Typography } from "@mui/material";
import { SIN_FILTROS, type Filtros, type VencimientoVista } from "@vencimientos/shared";
import { PlanillaTabla } from "../components/planilla/PlanillaTabla.js";
import { EditorVencimiento } from "../components/vencimientos/EditorVencimiento.js";
import { FiltrosBar } from "../components/vencimientos/FiltrosBar.js";
import { SinGastos } from "../components/vencimientos/SinGastos.js";
import { anioDe, sinVencimientosEn, textoAnioAnterior, textoAnioSiguiente, tituloPlanilla } from "../domain/planilla.js";
import { CARGANDO, ERROR_CARGA } from "../domain/textos.js";
import { useVistas } from "../hooks/useVistas.js";

export const PlanillaPage = () => {
  const [filtros, setFiltros] = useState<Filtros>(SIN_FILTROS);
  const [abierta, setAbierta] = useState<VencimientoVista | null>(null);
  const { hoy, tipos, medios, sinGastos, planillaDe, isLoading, isError } = useVistas(filtros);
  const [anio, setAnio] = useState(() => anioDe(hoy));
  const planilla = useMemo(() => planillaDe(anio), [planillaDe, anio]);

  if (isLoading) return <Typography sx={{ fontSize: 22 }}>{CARGANDO}</Typography>;
  if (isError) return <Alert severity="error">{ERROR_CARGA}</Alert>;
  if (sinGastos) return <SinGastos />;

  const tabla = planilla.grupos.length === 0
    ? <Typography sx={{ fontSize: 22, py: 3 }}>{sinVencimientosEn(anio)}</Typography>
    : <PlanillaTabla key={anio} planilla={planilla} hoy={hoy} onAbrir={setAbierta} />;

  return (
    <>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={2} sx={{ mb: 2 }}>
        <Button variant="outlined" size="large" onClick={() => setAnio(anio - 1)}>{textoAnioAnterior(anio)}</Button>
        <Typography variant="h4" component="h1">{tituloPlanilla(anio)}</Typography>
        <Button variant="outlined" size="large" onClick={() => setAnio(anio + 1)}>{textoAnioSiguiente(anio)}</Button>
      </Stack>
      <FiltrosBar filtros={filtros} tipos={tipos} medios={medios} onChange={setFiltros} />
      {tabla}
      <EditorVencimiento vista={abierta} onClose={() => setAbierta(null)} />
    </>
  );
};
