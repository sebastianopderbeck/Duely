export interface TabDef {
  path: string;
  label: string;
}

export const TABS: TabDef[] = [
  { path: "/", label: "Lo que viene" },
  { path: "/planilla", label: "Planilla" },
  { path: "/gastos", label: "Mis gastos" },
];

export const AJUSTES_PATH = "/ajustes";

export const tabActiva = (pathname: string): string | false =>
  TABS.find(({ path }) => path === pathname)?.path ?? false;
