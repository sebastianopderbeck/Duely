import { Alert, Button, Chip, Stack, Typography } from "@mui/material";
import { AnimatePresence, motion } from "framer-motion";
import { SIN_FILTROS, describirFiltros, type Filtros, type ItemListaDTO } from "@vencimientos/shared";

interface FilaDeChipsProps {
  titulo: string;
  items: ItemListaDTO[];
  elegido: string | null;
  onElegir: (id: string | null) => void;
}

interface OpcionDeChip {
  id: string | null;
  clave: string;
  nombre: string;
}

const TODOS = "todos";

const FilaDeChips = ({ titulo, items, elegido, onElegir }: FilaDeChipsProps) => {
  const opciones: OpcionDeChip[] = [
    { id: null, clave: TODOS, nombre: "Todos" },
    ...items.map(({ id, nombre }) => ({ id, clave: id, nombre })),
  ];
  const chips = opciones.map(({ id, clave, nombre }) => {
    const activo = id === elegido;
    return (
      <Chip
        key={clave}
        label={nombre}
        clickable
        onClick={() => onElegir(id)}
        color={activo ? "primary" : "default"}
        variant={activo ? "filled" : "outlined"}
        aria-pressed={activo}
        sx={{ height: 48, px: 1, fontSize: "1.05rem", borderRadius: 999, borderWidth: 2, fontWeight: activo ? 700 : 400 }}
      />
    );
  });
  return (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ sm: "center" }}>
      <Typography sx={{ minWidth: 150, fontWeight: 700, color: "text.secondary" }}>{titulo}</Typography>
      <Stack direction="row" gap={1} flexWrap="wrap">{chips}</Stack>
    </Stack>
  );
};

interface FiltrosBarProps {
  filtros: Filtros;
  tipos: ItemListaDTO[];
  medios: ItemListaDTO[];
  onChange: (filtros: Filtros) => void;
}

export const FiltrosBar = ({ filtros, tipos, medios, onChange }: FiltrosBarProps) => {
  const descripcion = describirFiltros(filtros, tipos, medios);
  const aviso = descripcion === null ? null : (
    <motion.div key="aviso" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
      <Alert
        severity="info"
        action={<Button color="inherit" variant="outlined" onClick={() => onChange(SIN_FILTROS)}>Ver todos</Button>}
      >
        {descripcion}
      </Alert>
    </motion.div>
  );
  return (
    <Stack spacing={1.5} sx={{ mb: 3 }}>
      <FilaDeChips titulo="Tipo" items={tipos} elegido={filtros.tipoId} onElegir={(tipoId) => onChange({ ...filtros, tipoId })} />
      <FilaDeChips titulo="Cómo se paga" items={medios} elegido={filtros.medioId} onElegir={(medioId) => onChange({ ...filtros, medioId })} />
      <AnimatePresence initial={false}>{aviso}</AnimatePresence>
    </Stack>
  );
};
