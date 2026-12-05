import { useState, type ReactElement, type ReactNode } from "react";
import { render, type RenderResult } from "@testing-library/react";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { QueryClientProvider, type QueryClient } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { theme } from "../theme.js";
import { ROUTER_FUTURE } from "../routerFuture.js";
import { UndoToastProvider } from "../components/undo/UndoToastProvider.js";
import { createAppQueryClient } from "../auth/queryClient.js";

interface ProvidersProps {
  children: ReactNode;
  route: string;
  queryClient?: QueryClient;
}

const Providers = ({ children, route, queryClient }: ProvidersProps) => {
  const [client] = useState(() => queryClient ?? createAppQueryClient());
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <QueryClientProvider client={client}>
        <UndoToastProvider>
          <MemoryRouter initialEntries={[route]} future={ROUTER_FUTURE}>{children}</MemoryRouter>
        </UndoToastProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};

interface RenderOptions {
  route?: string;
  client?: QueryClient;
}

interface WrapperProps {
  children: ReactNode;
}

export const crearWrapper = ({ route = "/", client }: RenderOptions) => {
  const Wrapper = ({ children }: WrapperProps) => <Providers route={route} queryClient={client}>{children}</Providers>;
  return Wrapper;
};

export function renderWithProviders(ui: ReactElement, { route = "/", client }: RenderOptions = {}): RenderResult {
  return render(<Providers route={route} queryClient={client}>{ui}</Providers>);
}
