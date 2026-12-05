import { useMemo, useState } from "react";
import { Alert, Box, Stack, Typography } from "@mui/material";
import { SIN_FILTROS, type VencimientoVista } from "@duely/shared";
import { useMe } from "../auth/useMe.js";
import { CalendarioDelMes } from "../components/resumen/CalendarioDelMes.js";
import { PlataPorTipo } from "../components/resumen/PlataPorTipo.js";
import { TarjetaDeAviso } from "../components/resumen/TarjetaDeAviso.js";
import { TarjetaQueda } from "../components/resumen/TarjetaQueda.js";
import { EditorVencimiento } from "../components/vencimientos/EditorVencimiento.js";
import { SinGastos } from "../components/vencimientos/SinGastos.js";
import { armarCalendario } from "../domain/calendario.js";
import { avisosDelInicio } from "../domain/resumen.js";
import { CARGANDO, ERROR_CARGA, saludo } from "../domain/textos.js";
import { useVistas } from "../hooks/useVistas.js";

export const ResumenPage = () => {
  const [abierta, setAbierta] = useState<VencimientoVista | null>(null);
  const { hoy, inicio, sinGastos, isLoading, isError } = useVistas(SIN_FILTROS);
  const { data: me } = useMe();
  const semanas = useMemo(() => armarCalendario(inicio.delCalendario, hoy), [inicio.delCalendario, hoy]);

  if (isLoading) return <Typography sx={{ fontSize: 22 }}>{CARGANDO}</Typography>;
  if (isError) return <Alert severity="error">{ERROR_CARGA}</Alert>;
  if (sinGastos) return <SinGastos />;

  const avisos = avisosDelInicio(inicio, hoy).map((aviso) => <TarjetaDeAviso key={aviso.clave} aviso={aviso} />);
  const reparto = inicio.porTipo.length === 0 ? null : <PlataPorTipo mes={inicio.mes} partes={inicio.porTipo} />;

  return (
    <>
      <Stack spacing={2}>
        <Typography variant="h4" component="h1">{saludo(me?.name ?? "")}</Typography>
        <TarjetaQueda resumen={inicio} />
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" }, gap: 2 }}>{avisos}</Box>
        <CalendarioDelMes mes={inicio.mes} semanas={semanas} hoy={hoy} onAbrir={setAbierta} />
        {reparto}
      </Stack>
      <EditorVencimiento vista={abierta} onClose={() => setAbierta(null)} />
    </>
  );
};
