import { Box, ButtonBase, Stack, Typography } from "@mui/material";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import { claveVencimiento, type IsoDate, type Mes, type VencimientoVista } from "@duely/shared";
import { DIAS_DE_LA_SEMANA, etiquetaDelDia, type DiaDelCalendario, type SemanaDelCalendario } from "../../domain/calendario.js";
import { contenidoCelda, etiquetaCelda } from "../../domain/celdaPlanilla.js";
import { LEYENDA_CALENDARIO, tituloCalendario } from "../../domain/resumen.js";
import { etiquetaFueraDelMes } from "../../domain/textos.js";
import { PALETA, coloresDe } from "../../theme.js";
import { Tarjeta } from "./Tarjeta.js";

const COLUMNAS = "repeat(7, minmax(0, 1fr))";
const TEXTO_CHICO = "1rem";
const TEXTO_DEL_GASTO = 18;

interface ItemDelCalendarioProps {
  vista: VencimientoVista;
  mes: Mes;
  hoy: IsoDate;
  onAbrir: (vista: VencimientoVista) => void;
}

const ItemDelCalendario = ({ vista, mes, hoy, onAbrir }: ItemDelCalendarioProps) => {
  const contenido = contenidoCelda(vista, hoy);
  const { fondo, texto, borde, estiloBorde } = coloresDe(contenido.aspecto);
  const otroMes = etiquetaFueraDelMes(vista, mes, hoy);
  const tilde = contenido.aspecto === "pagado"
    ? <CheckRoundedIcon aria-hidden sx={{ fontSize: 18, verticalAlign: "-3px", mr: 0.25, color: PALETA.bordePagado }} />
    : null;
  const deOtroMes = otroMes === null
    ? null
    : <Typography component="span" sx={{ display: "block", fontSize: TEXTO_CHICO }}>{otroMes}</Typography>;
  return (
    <ButtonBase
      onClick={() => onAbrir(vista)}
      aria-label={etiquetaCelda(vista, contenido, hoy)}
      sx={{ display: "block", width: "100%", textAlign: "left", mt: 0.5, p: 0.75, borderRadius: 0.5, bgcolor: fondo, color: texto, border: `1px ${estiloBorde} ${borde}` }}
    >
      <Typography component="span" sx={{ display: "block", fontSize: TEXTO_DEL_GASTO, fontWeight: 700, lineHeight: 1.25, wordBreak: "break-word" }}>
        {tilde}
        {vista.gasto.nombre}
      </Typography>
      <Typography component="span" sx={{ display: "block", fontSize: TEXTO_DEL_GASTO }}>{contenido.principal}</Typography>
      {deOtroMes}
    </ButtonBase>
  );
};

interface DiaProps {
  dia: DiaDelCalendario;
  mes: Mes;
  hoy: IsoDate;
  onAbrir: (vista: VencimientoVista) => void;
}

const Dia = ({ dia, mes, hoy, onAbrir }: DiaProps) => {
  if (!dia.delMes) return <Box aria-hidden />;
  const borde = dia.esHoy ? { border: "3px solid", borderColor: "primary.main" } : { border: `1px solid ${PALETA.borde}` };
  const fondo = dia.pasado ? PALETA.noSePaga : PALETA.papel;
  const colorDelNumero = dia.esHoy ? "primary.main" : "text.secondary";
  const items = dia.vencimientos.map((vista) => (
    <ItemDelCalendario key={claveVencimiento(vista.gasto.id, vista.mes)} vista={vista} mes={mes} hoy={hoy} onAbrir={onAbrir} />
  ));
  return (
    <Box sx={{ minHeight: 104, p: 0.75, borderRadius: 0.75, bgcolor: fondo, ...borde }}>
      <Typography sx={{ fontSize: TEXTO_CHICO, fontWeight: 700, color: colorDelNumero }}>{etiquetaDelDia(dia)}</Typography>
      {items}
    </Box>
  );
};

interface CalendarioDelMesProps {
  mes: Mes;
  semanas: SemanaDelCalendario[];
  hoy: IsoDate;
  onAbrir: (vista: VencimientoVista) => void;
}

export const CalendarioDelMes = ({ mes, semanas, hoy, onAbrir }: CalendarioDelMesProps) => {
  const leyenda = LEYENDA_CALENDARIO.map(({ aspecto, texto }) => {
    const colores = coloresDe(aspecto);
    return (
      <Stack key={aspecto} direction="row" alignItems="center" gap={0.75}>
        <Box aria-hidden sx={{ width: 16, height: 16, borderRadius: 0.25, bgcolor: colores.fondo, border: `1px ${colores.estiloBorde} ${colores.borde}` }} />
        <Typography sx={{ fontSize: TEXTO_CHICO, color: "text.secondary" }}>{texto}</Typography>
      </Stack>
    );
  });
  const encabezado = DIAS_DE_LA_SEMANA.map((nombre) => (
    <Typography key={nombre} aria-hidden sx={{ fontSize: TEXTO_CHICO, fontWeight: 700, color: "text.secondary", textAlign: "center" }}>{nombre}</Typography>
  ));
  const dias = semanas.flatMap(({ dias: delaSemana }) => delaSemana).map((dia) => (
    <Dia key={dia.fecha} dia={dia} mes={mes} hoy={hoy} onAbrir={onAbrir} />
  ));
  return (
    <Tarjeta titulo={tituloCalendario(mes)}>
      <Stack direction="row" flexWrap="wrap" gap={2} sx={{ mb: 1.5 }}>{leyenda}</Stack>
      <Box sx={{ display: "grid", gridTemplateColumns: COLUMNAS, gap: 0.75 }}>
        {encabezado}
        {dias}
      </Box>
    </Tarjeta>
  );
};
