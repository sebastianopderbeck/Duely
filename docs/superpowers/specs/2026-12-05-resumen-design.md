# Resumen del mes — diseño

Fecha: 2026-12-05
Estado: aprobado.
Boceto de referencia: `.superpowers/brainstorm/18311-1796500652/content/resumen-a-con-calendario.html` (montos de
ejemplo). Extiende `2026-12-05-vencimientos-design.md`; donde difieren, manda este documento.

## Por qué

Que ella sepa, apenas abre la app, **cuánto le falta pagar este mes**. Hoy la pantalla principal es «Lo que viene»,
una lista para actuar; el resumen le da primero el panorama del mes y, desde ahí, la lleva a la lista.

## Metas

- Una pestaña nueva **«Resumen»** que pasa a ser la pantalla principal.
- El número que manda es «Te queda pagar en <mes>»; lo pagado se ve como avance.
- Ver de un vistazo qué venció, qué vence esta semana y qué montos faltan anotar.
- Ver el mes en un **calendario**, día por día, y poder abrir cada vencimiento desde ahí.
- Ver en qué se va la plata del mes, por tipo.

## No metas

- Comparar con meses anteriores o mostrar evolución: la app arranca sin historial.
- Reparto por medio de pago o tarjeta.
- Filtros.
- Librerías de gráficos.

## Anti-metas

Además de las de la app (letra chica, acciones escondidas, nada solo al pasar el mouse):

- que el número principal no coincida con el «Te quedan» de «Lo que viene»;
- que un monto sugerido sume sin que se note;
- que un nombre del calendario quede cortado y no se sepa qué gasto es.

## Enfoques considerados

1. **Barras y medidor con MUI (`Box`)** — elegido. Cinco barras y una barra de avance no necesitan más; todos los
   números van escritos y respetan la letra grande de la app.
2. **MUI X Charts o Recharts.** Suma una dependencia y empuja a texto chico y datos que se leen solo al pasar el
   mouse. Descartado.

## Decisiones

### Rutas y pestañas

- «Resumen» en `/`, primera pestaña. Orden: Resumen, Lo que viene, Planilla, Mis gastos; Ajustes sigue aparte.
- «Lo que viene» pasa a `/lo-que-viene`.
- Una dirección desconocida (`*`) lleva al Resumen.

### Contenido, en este orden

1. **Saludo**, igual que en «Lo que viene».
2. **Tarjeta principal**
   - Rótulo «Te queda pagar en <mes>» y el monto en grande. Es el mismo número que `resumirMes(...).quedan.ARS`
     (pendientes del mes con monto anotado o sugerido). Cuenta hacia abajo con `CountUp` al pintar un pago.
   - Si incluye sugeridos (`quedanIncluyeSugerido`), una marca «≈ incluye N montos sugeridos».
   - Barra de avance con lo pagado: «Ya pagaste $ X de $ Y» y «N % pagado». **Total del mes** = pagado + lo que
     queda (anotado o sugerido), en pesos.
   - Si hay dólares pendientes, una línea aparte: «Aparte, en dólares: te quedan US$ N».
3. **Tres avisos**, cada uno con un botón que lleva a «Lo que viene»:
   - **Ya venció**: monto de lo vencido no pagado (de este mes y de meses anteriores), cantidad y nombres de los
     gastos con su mes. En rojo con ⚠.
   - **Esta semana vencen**: cantidad de pendientes de hoy a 7 días (`DIAS_ESTA_SEMANA`), su monto y cuántos no
     tienen monto.
   - **Falta anotar**: cantidad de pendientes del mes sin monto, con sus nombres. Botón «Anotarlos».
   - Un aviso en cero no desaparece: muestra un texto tranquilo («No tenés nada vencido», «Esta semana no vence
     nada», «Están todos los montos anotados») sin el color de alerta.
4. **Calendario del mes actual**
   - Semanas de lunes a domingo; los días que ya pasaron, más apagados; hoy con borde del color principal y «hoy».
   - Cada vencimiento cuya `fecha` (anotada o sugerida) cae en el mes, en su día, con nombre y monto, con el mismo
     contenido que la celda de la planilla («Falta el monto», «⚠ $ …» si es sugerido). Si es de otro mes (una
     factura de noviembre que vence el 2 de diciembre) lo dice («de noviembre»). Colores por `aspectoDe` /
     `coloresDe`, los mismos de la planilla; los pagados con ✓. «No se paga este mes» no aparece.
   - El nombre baja de renglón en vez de cortarse.
   - Leyenda: Pagado, Por pagar, Sugerido, Falta el monto, Venció.
   - Tocar un vencimiento abre `EditorVencimiento`, como en la planilla. Cada uno es un botón con texto, usable con
     teclado.
5. **«¿En qué se va la plata de <mes>?»**
   - Una barra por tipo con vencimientos en el mes, de mayor a menor, con monto y porcentaje del total del mes.
     Cuenta lo pagado y lo pendiente (anotado o sugerido), solo pesos. Si suma algún sugerido, el monto lleva «≈».
   - Un solo color (el principal) para todas las barras: la identidad la da el nombre escrito.

### Cambiar de mes (agregado el 2026-12-22)

- Abre en el mes de hoy. Debajo del saludo, «← <mes anterior>», «<Mes> <año>» y «<mes siguiente> →»; fuera del mes
  de hoy aparece «Volver a <mes de hoy>». En pantallas angostas el mes va arriba y los dos botones abajo.
- La tarjeta principal, el calendario y el reparto por tipo muestran el mes elegido. Para un mes que viene, los
  vencimientos se arman hasta ese mes (`rangoDelResumen`).
- Los tres avisos hablan de hoy, así que solo aparecen en el mes de hoy.
- En el calendario, «de <mes>» se compara con el mes que se ve, no con el de hoy.

### Estados de la página

- Cargando y error, como las otras páginas (`CARGANDO`, `ERROR_CARGA`).
- Sin gastos: el mismo `SinGastos` de «Lo que viene».

## Restricciones

- Reglas de `~/.claude/CLAUDE.md`: la lógica (totales, avisos, días del calendario, reparto por tipo, textos) va en
  módulos puros con su test al lado; los componentes solo pintan.
- Los cálculos de negocio van en `shared/src/domain/` y reutilizan `armarVencimientos`, `resumirMes`, `grupoDe` y
  `sumarPorMoneda`; los textos y lookups de vista, en `client/src/domain/`.
- El paquete compartido se está renombrando a `@duely/shared` en paralelo: el código nuevo usa el nombre vigente al
  implementar.
- Español rioplatense, letra de 18 px o más, botones de 48 px, `framer-motion` con `reducedMotion="user"`.

## Lo que queda para quien lo construya

- Nombres y forma exacta de las funciones de dominio y de los componentes.
- Cómo comparte la página los datos con `useVistas` (extenderlo o un hook propio).
- Animación de entrada de las tarjetas y del calendario, dentro de lo que ya usa la app.
- Ancho angosto: el calendario puede pasar a una lista por día debajo de ~700 px; no hace falta optimizarlo.
