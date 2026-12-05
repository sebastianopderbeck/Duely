import { Stack, Typography } from "@mui/material";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";

export const Brand = () => (
  <Stack direction="row" spacing={1.5} alignItems="center">
    <EventAvailableRoundedIcon color="primary" sx={{ fontSize: 36 }} aria-hidden />
    <Typography component="span" variant="h5" color="primary.dark">Vencimientos</Typography>
  </Stack>
);
