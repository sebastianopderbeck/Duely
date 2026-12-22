import { useMemo, useState } from "react";
import { Alert, Box, Stack, Typography } from "@mui/material";
import { SIN_FILTROS, mesDe, type VencimientoVista } from "@duely/shared";
import { useMe } from "../auth/useMe.js";
import { CalendarioDelMes } from "../components/resumen/CalendarioDelMes.js";
import { CambiarDeMes } from "../components/resumen/CambiarDeMes.js";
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
  const { hoy, inicioDe, sinGastos, isLoading, isError } = useVistas(SIN_FILTROS);
  const [mes, setMes] = useState(() => mesDe(hoy));
  const { data: me } = useMe();
  const inicio = useMemo(() => inicioDe(mes), [inicioDe, mes]);
  const semanas = useMemo(() => armarCalendario(inicio.delCalendario, mes, hoy), [inicio.delCalendario, mes, hoy]);

  if (isLoading) return <Typography sx={{ fontSize: 22 }}>{CARGANDO}</Typography>;
  if (isError) return <Alert severity="error">{ERROR_CARGA}</Alert>;
  if (sinGastos) return <SinGastos />;

  const avisos = avisosDelInicio(inicio, hoy).map((aviso) => <TarjetaDeAviso key={aviso.clave} aviso={aviso} />);
  const grillaDeAvisos = avisos.length === 0 ? null : (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, minmax(0, 1fr))" }, gap: 2 }}>{avisos}</Box>
  );
  const reparto = inicio.porTipo.length === 0 ? null : <PlataPorTipo mes={inicio.mes} partes={inicio.porTipo} />;

  return (
    <>
      <Stack spacing={2}>
        <Typography variant="h4" component="h1">{saludo(me?.name ?? "")}</Typography>
        <CambiarDeMes mes={mes} hoy={hoy} onCambiar={setMes} />
        <TarjetaQueda resumen={inicio} />
        {grillaDeAvisos}
        <CalendarioDelMes mes={inicio.mes} semanas={semanas} hoy={hoy} onAbrir={setAbierta} />
        {reparto}
      </Stack>
      <EditorVencimiento vista={abierta} onClose={() => setAbierta(null)} />
    </>
  );
};
