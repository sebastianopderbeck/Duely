import { vi, type Mock } from "vitest";
import type { GastoDTO, ItemListaDTO, VencimientoDTO } from "@vencimientos/shared";

export type Respuesta = Response | Promise<Response>;
export type Handler = (body: unknown) => Respuesta;
export type FetchMock = Mock<(url: string, init?: RequestInit) => Promise<Response>>;

export interface Llamada {
  metodo: string;
  url: string;
  body: unknown;
}

export interface DatosDePrueba {
  tipos: ItemListaDTO[];
  medios: ItemListaDTO[];
  gastos: GastoDTO[];
  anotados: VencimientoDTO[];
}

const NO_ENCONTRADO = 404;

export const respond = (body: unknown, status = 200): Response =>
  status === 204
    ? new Response(null, { status })
    : new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export const pendiente = (): { respuesta: Promise<Response>; responder: (response: Response) => void } => {
  let responder: (response: Response) => void = () => undefined;
  const respuesta = new Promise<Response>((resolve) => {
    responder = resolve;
  });
  return { respuesta, responder };
};

const leerBody = (init?: RequestInit): unknown => (typeof init?.body === "string" ? JSON.parse(init.body) : undefined);

export const stubApi = (rutas: Map<string, Handler>): FetchMock => {
  const fetchMock: FetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    const handler = rutas.get(`${init?.method ?? "GET"} ${url}`);
    return handler ? handler(leerBody(init)) : respond({ error: "No encontrado" }, NO_ENCONTRADO);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

export const rutasDeDatos = ({ tipos, medios, gastos, anotados }: DatosDePrueba): [string, Handler][] => [
  ["GET /api/tipos", () => respond(tipos)],
  ["GET /api/medios", () => respond(medios)],
  ["GET /api/gastos", () => respond(gastos)],
  ["GET /api/vencimientos", () => respond(anotados)],
];

export const llamadas = (fetchMock: FetchMock, metodo: string): Llamada[] =>
  fetchMock.mock.calls
    .filter(([, init]) => (init?.method ?? "GET") === metodo)
    .map(([url, init]) => ({ metodo, url, body: leerBody(init) }));
