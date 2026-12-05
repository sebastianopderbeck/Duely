import { Button, Stack, Typography } from "@mui/material";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import { Link as RouterLink } from "react-router-dom";
import { AGREGAR_GASTO, RUTA_AGREGAR_GASTO } from "../../domain/misGastos.js";
import { SIN_GASTOS } from "../../domain/textos.js";

export const SinGastos = () => (
  <Stack spacing={3} alignItems="flex-start">
    <Typography variant="h4" component="h1">{SIN_GASTOS}</Typography>
    <Button component={RouterLink} to={RUTA_AGREGAR_GASTO} variant="contained" size="large" startIcon={<AddRoundedIcon />}>
      {AGREGAR_GASTO}
    </Button>
  </Stack>
);
