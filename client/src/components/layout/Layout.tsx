import type { ReactNode } from "react";
import { Box, Button, Container, Stack, Tab, Tabs } from "@mui/material";
import SettingsRoundedIcon from "@mui/icons-material/SettingsRounded";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { Brand } from "./Brand.js";
import { AJUSTES_PATH, TABS, tabActiva } from "./tabs.js";

const ANCHO_MAXIMO = 1200;

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const { pathname } = useLocation();
  const activa = tabActiva(pathname);
  const enAjustes = pathname === AJUSTES_PATH;
  const tabs = TABS.map(({ path, label }) => (
    <Tab key={path} value={path} label={label} component={RouterLink} to={path} />
  ));
  return (
    <>
      <Box
        component="header"
        sx={{ position: "sticky", top: 0, zIndex: "appBar", bgcolor: "background.paper", borderBottom: 1, borderColor: "divider" }}
      >
        <Container sx={{ maxWidth: ANCHO_MAXIMO }} maxWidth={false}>
          <Stack direction={{ xs: "column", md: "row" }} alignItems="center" spacing={{ xs: 1, md: 4 }} sx={{ py: 1 }}>
            <Brand />
            <Tabs value={activa} aria-label="Pantallas" variant="scrollable" allowScrollButtonsMobile sx={{ flexGrow: 1 }}>
              {tabs}
            </Tabs>
            <Button
              component={RouterLink}
              to={AJUSTES_PATH}
              variant={enAjustes ? "contained" : "outlined"}
              startIcon={<SettingsRoundedIcon />}
            >
              Ajustes
            </Button>
          </Stack>
        </Container>
      </Box>
      <Container component="main" maxWidth={false} sx={{ maxWidth: ANCHO_MAXIMO, py: 4 }}>
        {children}
      </Container>
    </>
  );
};
