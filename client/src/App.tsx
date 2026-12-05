import { CssBaseline, ThemeProvider } from "@mui/material";
import { QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { theme } from "./theme.js";
import { ROUTER_FUTURE } from "./routerFuture.js";
import { Layout } from "./components/layout/Layout.js";
import { LO_QUE_VIENE_PATH, RESUMEN_PATH } from "./components/layout/tabs.js";
import { AuthGate } from "./components/auth/AuthGate.js";
import { createAppQueryClient } from "./auth/queryClient.js";
import { PageTransition } from "./components/motion/PageTransition.js";
import { LoQueVienePage } from "./pages/LoQueVienePage.js";
import { ResumenPage } from "./pages/ResumenPage.js";
import { PlanillaPage } from "./pages/PlanillaPage.js";
import { MisGastosPage } from "./pages/MisGastosPage.js";
import { AjustesPage } from "./pages/AjustesPage.js";
import { DeudasPage } from "./pages/DeudasPage.js";
import { DeudaPage } from "./pages/DeudaPage.js";
import { UndoToastProvider } from "./components/undo/UndoToastProvider.js";

const queryClient = createAppQueryClient();

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path={RESUMEN_PATH} element={<PageTransition><ResumenPage /></PageTransition>} />
        <Route path={LO_QUE_VIENE_PATH} element={<PageTransition><LoQueVienePage /></PageTransition>} />
        <Route path="/planilla" element={<PageTransition><PlanillaPage /></PageTransition>} />
        <Route path="/gastos" element={<PageTransition><MisGastosPage /></PageTransition>} />
        <Route path="/deudas" element={<PageTransition><DeudasPage /></PageTransition>} />
        <Route path="/deudas/:id" element={<PageTransition><DeudaPage /></PageTransition>} />
        <Route path="/ajustes" element={<PageTransition><AjustesPage /></PageTransition>} />
        <Route path="*" element={<PageTransition><ResumenPage /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
};

export const App = () => (
  <ThemeProvider theme={theme}>
    <CssBaseline />
    <MotionConfig reducedMotion="user">
      <QueryClientProvider client={queryClient}>
        <UndoToastProvider>
          <BrowserRouter future={ROUTER_FUTURE}>
            <AuthGate>
              <Layout>
                <AnimatedRoutes />
              </Layout>
            </AuthGate>
          </BrowserRouter>
        </UndoToastProvider>
      </QueryClientProvider>
    </MotionConfig>
  </ThemeProvider>
);
