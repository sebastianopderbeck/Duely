# Vencimientos — diseño

Fecha: 2026-12-05
Estado: en revisión.
Boceto de referencia: `docs/superpowers/mockups/2026-12-05-pantalla-principal.html` (se abre en el navegador; los
montos son de ejemplo). El boceto muestra la forma y el tono; donde difiere de este documento (por ejemplo, en qué
muestran los meses futuros de la planilla), manda el documento.

## Por qué

La usuaria, una persona mayor, lleva hoy en un Excel sus **gastos recurrentes**: servicios de la casa, seguros,
suscripciones, cuotas y lo que se paga una vez por año. El Excel tiene una fila por gasto, agrupadas en bloques por
medio de pago (cada tarjeta, con su TOTAL), y por cada mes dos columnas: fecha de vencimiento y monto. Cuando llega
una factura anota la fecha y el monto; cuando la paga, **pinta la celda**.

Esta app reemplaza ese Excel con algo pensado para ella: que vea de un vistazo **qué tiene que pagar, cuándo y
cuánto le falta en el mes**, que anote los montos a mano mes a mes y que marque lo pagado con un toque. La usa
**ella sola, desde la computadora**; el autor no la usa.

## Metas

- Cargar sus gastos recurrentes una vez (nombre, tipo, cómo se paga, cada cuánto) y anotar mes a mes la fecha y el
  monto de cada uno.
- Ver los próximos vencimientos ordenados por urgencia, con lo vencido bien visible, y marcar lo pagado.
- Ver la **planilla** de meses en columnas, agrupada por medio de pago con sus totales, como el Excel que ya conoce.
- Filtrar por tipo (casa, seguros, suscripciones…) y por medio de pago (cada tarjeta, efectivo, transferencia).
- Que la app **sugiera** el monto cuando suele repetirse, **avisando** que es una sugerencia.
- Que sea amable para una persona mayor y que tenga animaciones que acompañen lo que pasa.
- Publicada en Vercel, con login de Google.

Se considera un éxito cuando ella deja el Excel y hace todo sola: agregar un gasto, anotar los montos del mes,
pintar lo pagado y mirar la planilla.

## No metas

- **Gastos corrientes del mes** y el **resumen completo de la tarjeta**: solo entra lo que se repite.
- **Subir o leer facturas** (PDF, fotos, mails). Todo se anota a mano.
- **Avisos fuera de la app** (mail, push, WhatsApp). Por ahora los avisos son solo dentro de la app.
- **Convertir dólares a pesos.** Los totales en dólares van aparte.
- **Importar el historial del Excel.** Arranca vacía desde el mes en que se carga cada gasto.
- **Celular o tablet como prioridad.** Se diseña para la computadora (ver «Pantallas»).
- **Varias personas con datos separados.** Hay una sola usuaria.

## Anti-metas

Sería un fracaso aunque funcione si:

- ella se pierde: letra chica, acciones escondidas (solo al pasar el mouse, solo con ícono), palabras técnicas;
- un clic equivocado le hace perder datos o la deja sin saber qué pasó;
- un monto **sugerido** se ve igual que uno anotado por ella;
- un filtro olvidado le esconde gastos sin que se dé cuenta;
- la sesión vence seguido y tiene que volver a entrar con Google a cada rato.

## Decisiones tomadas en la conversación

- **Pantalla principal: «Lo que viene»**, una lista por urgencia (opción A del boceto). **Segunda pestaña:
  «Planilla»**, meses en columnas agrupados por medio de pago (opción C).
- **No hay «cargar factura».** El monto y la fecha se anotan a mano. El botón dice «Anotar monto».
- **Montos sugeridos con aviso**: si el monto suele repetirse, la app lo propone y lo marca como sugerido hasta que
  ella lo confirma.
- **Avisos solo dentro de la app.**
- **Mismo stack que Ledgerly** (ver «Enfoques»).
- Ella carga todo, desde la computadora.

## Enfoques considerados

1. **Copiar la arquitectura de Ledgerly** — elegido. Workspaces de Bun (`shared`, `server`, `client`); React 18,
   Vite, MUI y React Query; Express y Mongoose sobre MongoDB Atlas; en Vercel, el cliente como sitio estático y
   Express como una sola función; login de Google del lado del server con cookie firmada y lista de mails. El login,
   el deploy y los tests ya están probados en Ledgerly y el autor mantiene las dos apps con el mismo conocimiento. El
   costo es tener más piezas de las que una app chica necesita (un server propio).
2. **Solo cliente con Firebase o Supabase** (login y base como servicio). Menos código y sin server, pero es otro
   stack y las reglas (sugerencias, frecuencias) quedarían repartidas entre cliente y reglas de la base. Descartado:
   el autor pidió el mismo stack.
3. **Next.js en Vercel** (rutas de API y Auth.js). Lo más integrado con Vercel, pero cambia el stack y el login
   distinto al de Ledgerly. Descartado por lo mismo.

## Conceptos

### Gasto

Lo que se repite. Se carga una vez.

| Campo | Notas |
|---|---|
| nombre | requerido, 1 a 60 caracteres. Ej.: «Edenor», «Seguro camioneta» |
| tipo | uno de la lista de tipos |
| medio de pago | uno de la lista de medios |
| moneda | pesos (por defecto) o dólares |
| frecuencia | mensual (por defecto), bimestral, trimestral, semestral o anual |
| día habitual | día del mes en que suele vencer (1 a 31), opcional |
| desde | mes del primer vencimiento; por defecto, el mes en que se carga |
| hasta | último mes, opcional. Sirve para cuotas y para dar de baja |

Los meses en que un gasto vence salen de `desde`, la frecuencia y `hasta`: un bimestral que arranca en marzo vence
en marzo, mayo, julio…

**Dar de baja** («Ya no lo pago») completa `hasta` con el mes actual: el pasado queda. **Borrar** un gasto lo saca
de todos los meses y se ofrece con «Deshacer»; sirve para corregir un error.

### Vencimiento

Lo que corresponde pagar de un gasto en un mes. Un vencimiento tiene:

- **fecha** (día concreto);
- **monto**;
- **pagado** sí o no (y cuándo se marcó);
- **«este mes no se paga»**: para un mes en que no corresponde (el jardinero no vino, un mes bonificado). Un
  vencimiento así no suma ni aparece como pendiente.

Cada vencimiento está en uno de estos estados, y cada uno se ve distinto:

| Estado | Qué significa | Cómo se ve |
|---|---|---|
| **Falta el monto** | no tiene monto anotado ni sugerido y ya es momento de anotarlo (ver «Horizonte») | «Falta el monto» y botón «Anotar monto» |
| **Todavía no** | no tiene monto anotado ni sugerido y es más adelante que el horizonte | solo en la planilla: celda vacía y clara, sin alerta |
| **Sugerido** | la app propone el monto (ver abajo) | borde amarillo punteado y «⚠ Monto sugerido: igual que los meses anteriores» |
| **Anotado** | ella anotó el monto | normal |
| **Pagado** | ella lo pintó | verde con ✓ |
| **Vencido** | la fecha ya pasó y no está pagado (con o sin monto) | rojo, arriba de todo |
| **No se paga este mes** | lo marcó así | no aparece en «Lo que viene»; en la planilla, gris con «—» |

### Sugerencias de monto y fecha

- **Monto:** se miran los **dos vencimientos más recientes anteriores a este que tengan un monto confirmado por ella**
  (anotado o pagado), salteando los sugeridos, los que no tienen monto y los «no se paga este mes». Si existen y **los
  dos montos son iguales**, ese monto se sugiere. Si no, queda sin monto. Como solo cuentan los confirmados, la
  sugerencia vale igual para los meses futuros: un seguro con octubre y noviembre en $ 92.000 confirmados aparece
  sugerido en diciembre, enero y los siguientes, hasta que ella anote otro monto.
- **Fecha:** si no la anotó, se sugiere el mismo día del mes que el último vencimiento con fecha; si no hay ninguno,
  el día habitual del gasto; si tampoco hay, el último día del mes. Ajustado al largo del mes (31 → 30 en
  noviembre). Una fecha sugerida se muestra con «≈».
- **Un monto sugerido cuenta en los totales**, para que el total del mes no salga corto, pero sigue marcado como
  sugerido.
- **Se confirma al pagar:** «Ya lo pagué» sobre un monto sugerido pregunta en el lugar «¿Pagaste $ 92.000?» con
  «Sí» y «Fue otro monto» (que abre el editor con el monto puesto). Al confirmar queda anotado y pagado. También se
  puede confirmar o corregir desde el editor sin pagarlo.
- Las sugerencias se calculan al mostrar, no se guardan: si ella corrige un mes anterior, la sugerencia cambia sola.

### Horizonte

El horizonte es hasta dónde la app le pide atención: **desde hoy hasta el más lejano entre el fin del mes actual y
hoy + 14 días**. Así, a fin de mes también ve lo que vence en los primeros días del mes siguiente, sin llenarle la
lista de gastos del mes que viene cuya factura todavía no puede tener.

- «Lo que viene» muestra lo vencido y lo que vence dentro del horizonte.
- Un vencimiento sin monto dentro del horizonte (o vencido) está en «Falta el monto». Más allá del horizonte está en
  «Todavía no»: no es una alerta, solo una celda vacía en la planilla.
- Los montos sugeridos se muestran en cualquier mes, también más allá del horizonte.

### Tipos y medios de pago

Dos listas que ella administra desde «Ajustes» (agregar, cambiar el nombre, quitar si ningún gasto lo usa).

- **Tipos iniciales:** Casa, Seguros, Suscripciones, Cuotas y préstamos, Impuestos, Otros.
- **Medios iniciales:** Efectivo, Transferencia. Las tarjetas las agrega ella (por ejemplo, «Visa 1234»,
  «Amex», «Master Ciudad»). Un medio es solo un nombre: todos se comportan igual. Lo que va con tarjeta o débito
  automático también se pinta a mano cuando ella lo ve cobrado, como hace hoy en el Excel; nada se marca pagado
  solo.
- El orden de las listas lo elige ella en «Ajustes» (subir y bajar) y es el orden de los grupos en la planilla y de
  los chips de filtro.

## Pantallas

Todo en español rioplatense, con voseo y palabras simples. Diseñado para computadora (ancho de 1280 px o más); en
pantallas más angostas tiene que poder usarse (una columna), sin optimizarse.

Arriba, tres pestañas grandes: **Lo que viene**, **Planilla** y **Mis gastos**. Un acceso a **Ajustes** (tipos,
medios de pago, salir).

### Lo que viene (pantalla principal)

Ver el boceto, pestaña «Lo que viene».

- Encabezado con un saludo y los totales. Todos se cuentan por el **mes al que pertenece el vencimiento**, igual que
  la planilla:
  - «Te quedan $ 279.200 por pagar en diciembre.»: los vencimientos de diciembre no pagados, con monto anotado o
    sugerido. Si hay en dólares: «… y US$ 12». Si alguno de diciembre no tiene monto: «(faltan 2 montos)».
  - Si quedó algo sin pagar de meses anteriores, una segunda línea en rojo: «Y $ 48.300 que ya vencieron en meses
    anteriores.»
  - Al pintar un pago, baja contando la línea que corresponde: la de diciembre o la de meses anteriores.
- **Filtros**: una fila «Tipo» y otra «Cómo se paga», cada una con «Todos» y un chip por opción, una selección por
  fila. Los filtros afectan la lista y la línea del total. Cuando hay un filtro activo se ve un aviso claro
  «Mostrando solo Seguros · Ver todos». Los filtros **no** se recuerdan entre visitas: al volver a entrar se ve todo.
- **Grupos**, en este orden y cada uno ordenado por fecha:
  - **Ya venció**: lo no pagado con fecha anterior a hoy, de cualquier mes desde que empezó a usar la app;
  - **Esta semana**: de hoy a 7 días; lo de hoy dice «hoy»;
  - **Más adelante**: el resto hasta el final del horizonte.
  Cada fila de otro mes que no sea el actual lo dice («de noviembre», «de enero») para que no se confunda.
- Cada fila: nombre grande, tipo y medio de pago, fecha, monto (o «Falta el monto») y **un solo botón principal**:
  «Ya lo pagué» o «Anotar monto». Un clic en la fila abre el editor.
- **Ya pagados en <mes>**: al final, cerrado, con cantidad y suma de los vencimientos **del mes actual** ya pagados;
  al abrirlo se ve la lista y cada uno se puede despintar. Un pago pintado del mes actual se anima hacia este grupo;
  uno de otro mes (un vencido de noviembre, algo de enero pagado antes) se pliega y se va, el aviso dice «Listo,
  Edenor de noviembre quedó pagado», y se ve pintado en su columna de la planilla.

### Planilla

Ver el boceto, pestaña «Planilla».

- Un año calendario (enero a diciembre) con flechas para cambiar de año. La primera columna (nombres) queda fija y
  al entrar se ve el mes actual.
- Filas agrupadas por medio de pago, con una fila de subtotal por medio y mes, y al final **Total del mes** (su
  «SUMATORIA TOTAL»). Pesos y dólares en totales separados.
- Cada celda muestra monto y fecha. Colores: verde pagado, amarillo punteado sugerido, rojo vencido, «Falta el
  monto» dentro del horizonte, celda vacía y clara para «Todavía no», gris con «—» cuando ese mes no vence o no se
  paga.
- Los totales suman lo anotado y lo sugerido. Si un total incluye algún sugerido, lleva «≈» delante.
- Clic en una celda: abre el editor de ese vencimiento.
- Los mismos filtros de «Lo que viene».

### Editor de un vencimiento

Un panel con campos grandes: **fecha**, **monto**, botón **«Ya lo pagué»** (o «Lo despinto» si ya está pagado) y
un enlace secundario **«Este mes no se paga»**. Si el monto es sugerido, se ve el aviso y un botón «Confirmar este
monto». Guardar y cerrar en un solo botón.

### Mis gastos

Lista de gastos activos (y, aparte y cerrada, los dados de baja), agrupada por tipo, con un botón grande «Agregar un
gasto». El formulario pide lo de «Gasto» en ese orden, con valores por defecto para todo lo opcional. Las preguntas
están en lenguaje de ella: «¿Cada cuánto se paga?», «¿Qué día suele vencer?», «¿Termina en algún mes?».

## Cómo se siente

### Amable para una persona mayor

- Letra base de 18 px o más; montos y nombres más grandes. Contraste AA como mínimo en todo el texto.
- Botones de 48 px de alto o más, siempre con texto (un ícono solo nunca es la única pista).
- Nada que aparezca solo al pasar el mouse.
- **Sin carteles de «¿Estás segura?»**: cada acción se puede deshacer. Después de pintar, despintar, borrar o dar de
  baja aparece abajo un aviso «Listo, Metrogas quedó pagado · Deshacer» durante unos segundos.
- Mensajes de error en palabras simples y con qué hacer («No se pudo guardar. Revisá la conexión a internet y probá
  de nuevo.»).
- Fechas como «15 de dic.», montos como «$ 92.000» (formato de Argentina).
- Todo se puede usar con teclado.

### Animaciones

Con `framer-motion`, cortas (hasta ~400 ms) y nunca bloquean.

- **Pintar un pago:** la fila se pone verde, aparece el ✓ con un pequeño rebote, la fila se pliega y se va a «Ya
  pagados»; el total «Te quedan» baja contando.
- Filas que entran y salen al filtrar o cambiar de grupo se reacomodan con animación de layout.
- Cambio de pestaña con un fundido corto. El aviso de «Deshacer» sube desde abajo.
- Si la computadora tiene «reducir movimiento», las animaciones se apagan (`MotionConfig reducedMotion="user"`).

## Login y datos

- **Login con Google** como en Ledgerly (`docs/superpowers/specs/2026-10-16-login-multiusuario-design.md` en el
  repo de Ledgerly): OAuth del lado del server con PKCE, scopes `openid email profile`, cookie de sesión firmada
  (`jose`), `HttpOnly`, `SameSite=Lax`, chequeo de `Origin` en las escrituras. Solo entran los mails de
  `ALLOWED_EMAILS` (el de ella). La pantalla de login es un botón grande «Entrar con Google» y, si el mail no está
  en la lista, un mensaje claro.
- **Sesión larga y que se renueva**: dura 180 días y se renueva en cada visita, así ella casi nunca ve el login.
- **Datos únicos, sin separar por usuario**: todos los mails permitidos ven los mismos datos. Hay una sola usuaria;
  si alguna vez el autor entra para ayudarla, ve lo mismo que ella.
- **«Hoy»** se calcula en hora de Argentina (`America/Argentina/Buenos_Aires`), en el server y en el cliente.

## Stack y estructura

Igual que Ledgerly, salvo lo que no hace falta (PDFs, mails, OCR, crons):

- Workspaces de Bun: `shared` (tipos, esquemas `zod` y la lógica de negocio pura), `server`, `client`. TypeScript
  estricto. Node 22.
- Cliente: React 18, Vite, MUI 6, React Query 5, React Router 6, `framer-motion`, `clsx`.
- Server: Express 4, Mongoose 8, `google-auth-library`, `jose`, `cookie-parser`.
- Tests: Vitest, Testing Library (jsdom), Supertest, `mongodb-memory-server`.
- Sigue las reglas de `~/.claude/CLAUDE.md`: la lógica de negocio (frecuencias, sugerencias, estados, agrupación por
  urgencia, totales, formatos) vive en un `domain/` de TypeScript puro, un archivo por concepto con su test al lado;
  los componentes solo pintan.
- La lógica de negocio va en `shared/src/domain/` para que la usen el server (validar) y el cliente (armar las
  vistas). El server guarda gastos, vencimientos anotados, tipos y medios; las vistas («Lo que viene», planilla,
  sugerencias) se arman con esas funciones puras. Con ~40 gastos y 12 meses es poco trabajo.

### Deploy

- **Vercel**, plan Hobby: `client/dist` como sitio estático y `api/index.ts` como única función (Express), con los
  mismos `rewrites` y headers de seguridad que Ledgerly, región `gru1`. Sin crons.
- **MongoDB Atlas**: un proyecto propio con un cluster gratuito (M0), separado del de Ledgerly, en la región de São
  Paulo, con backups activados si el plan lo permite.
- **Variables:** `MONGODB_URI`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `ALLOWED_EMAILS`,
  `PUBLIC_URL`. El server no arranca si falta alguna y dice cuál.
- **Desarrollo local** en puertos que no choquen con Ledgerly: server 4200, cliente 5174, Mongo de Docker en 27019.

### Lo que hace el autor a mano (va al README)

1. Crear el repo en GitHub.
2. Google Cloud: proyecto nuevo, pantalla de consentimiento externa y publicada, cliente OAuth «Aplicación web» con
   las redirect URIs de local y de Vercel.
3. Atlas: proyecto y cluster M0, usuario de base, acceso de red para Vercel.
4. Vercel: proyecto conectado al repo y las variables de entorno, con el mail de la usuaria en `ALLOWED_EMAILS`.

## Lo que queda para quien la construya

- Rutas exactas de la API y forma de los DTOs.
- Estructura de componentes y hooks, dentro de las reglas de `~/.claude/CLAUDE.md`.
- Paleta y tipografía, dentro de lo de «Amable para una persona mayor» (el boceto usa tonos cálidos con verde como color
  principal).
- Qué pasa con vencimientos ya anotados si después se cambia la frecuencia o `desde` de un gasto (que no se pierda
  nada de lo anotado).
- Plan de tests.

## Decisiones mías (a revisar)

- Frecuencias: mensual, bimestral, trimestral, semestral y anual.
- Regla de sugerencia: los dos últimos montos confirmados iguales; vale también para los meses futuros.
- «Este mes no se paga», para no arrastrar un vencido que no corresponde.
- Horizonte: hasta el fin del mes o 14 días, lo que esté más lejos. Grupos de «Lo que viene»: vencido, 7 días, resto
  del horizonte.
- Totales por el mes del vencimiento; lo vencido de meses anteriores en una línea aparte.
- Los medios de pago son solo nombres: lo de tarjeta o débito automático también se pinta a mano.
- Filtros que no se recuerdan entre visitas, con aviso visible cuando hay uno activo.
- Tipos y medios de pago editables, con listas iniciales.
- Sesión de 180 días que se renueva sola.
- Datos únicos, sin separar por usuario.
- Lógica de negocio en `shared/src/domain/`, vistas armadas en el cliente.
- Atlas en un proyecto propio, separado de Ledgerly.
- Puertos locales 4200 / 5174 / 27019.
