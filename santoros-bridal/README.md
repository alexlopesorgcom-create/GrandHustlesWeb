# Santoro’s Bridal, prototipo de SHINOVARE

Demostración comercial de una plataforma para una tienda de vestidos de quinceañera y organización de eventos
en Santa Ana, California. Es navegable de principio a fin, en español e inglés, y no es el producto definitivo.

**No cobra, no reserva y no envía datos.** La colección, los precios, las existencias, los salones, los pedidos y
las personas del panel son simulados. Las imágenes son ilustrativas y están creadas por computadora.

## Empezar

Requiere Node 22.18 o posterior.

```bash
cd santoros-bridal
npm install
npm run dev        # http://localhost:3000
```

| Orden | Para qué |
|---|---|
| `npm run build` y `npm start` | Versión compilada, la que conviene enseñar |
| `npm run typecheck` y `npm run lint` | Tipos y estilo |
| `npm test` | Reglas: filtros, tallas, precios, agenda, simulador, textos e imágenes |
| `npm run test:e2e` | Recorridos en navegador, en escritorio y móvil. Necesita Playwright en el equipo |

## Qué incluye

| Página | Ruta | Interacción |
|---|---|---|
| Portada | `/es` | El vestido da la vuelta completa al bajar, arrastrar o usar el mando |
| Vestidos | `/es/vestidos` | Filtros por color, talla y estilo combinables, orden, enlace compartible |
| Ficha | `/es/vestidos/granada` | Cinco tomas, lupa, visor con zoom y pellizco, guía de tallas, vestidos vecinos |
| Atelier | `/es/atelier` | Falda, escote, mangas, telas, bordado y extras; guardar, compartir y descargar |
| Favoritos y bolsa | `/es/favoritos`, `/es/bolsa` | Se conservan en el navegador, con opción de deshacer |
| Pago | `/es/checkout` | Tres pasos con tarjeta de demostración ya puesta. No pide datos de tarjeta |
| Citas | `/es/citas` | Motivo, calendario, horas libres y comprobante |
| Eventos | `/es/eventos` | Salones y momentos, visor ampliado, paso directo a la cotización |
| Paquetes | `/es/paquetes` | Cotizador por invitados, salón, servicios y presupuesto; se imprime como invitación |
| Panel | `/es/panel` | Resumen, pedidos, citas, existencias y cotizaciones, conectado con la tienda |
| Qué es real | `/es/prototipo` | Lista clara de lo real y lo simulado, y botón para borrar los datos |

El idioma se cambia desde cualquier página sin recargar: la lectura sigue en el mismo punto y lo que se estaba
llenando (una cotización, una cita, un diseño) no se pierde.

La tienda y el panel comparten los mismos datos: una compra, una cita o una cotización hechas en la tienda
aparecen en el panel, y una talla puesta en cero en el panel sale agotada en la ficha.

### Para enseñarla en cinco minutos

1. **Portada.** Bajar despacio: el vestido da la vuelta completa. También se gira arrastrándolo.
2. **Vestidos.** Filtrar por color y talla, abrir Granada y pasar la lupa por el bordado.
3. **Atelier.** Cambiar falda, tono y bordado, verlo de espaldas y añadirlo a la bolsa.
4. **Pago.** Terminar la compra de demostración: la tarjeta ya viene puesta.
5. **Panel.** El pedido recién hecho ya está ahí. Poner una talla en cero y verla agotada en la ficha.

Antes de cada presentación, «Borrar mis datos de la demo», en la página «Qué es real», la deja como nueva.

## Qué se tomó de la tienda

| Dato | Fuente |
|---|---|
| Nombre, dirección y teléfono | El encargo; el teléfono coincide con su página |
| Correo y enlaces a Instagram y Facebook | [Su página](https://brand.page/santorosbridalevents) |
| Quinceañeras, Sweet 16, bodas y otros eventos | Su página y [su portafolio](https://brand.page/santorosbridalevents/portfolio) |
| Barra, mesa de postres, limusina y party bus | Su portafolio |
| Paquetes solo por teléfono y la frase sobre el presupuesto | Su página y su portafolio |

Todo lo demás es simulado. Horario, precios, tallas, salones y fotografías no se han confirmado con la tienda.

## Cómo está organizado

```
app/          Rutas. (tienda) y (panel) tienen marcos distintos; [lang] es es | en
components/   Una carpeta por área, cada pieza con su CSS Module
content/      Todos los textos, en español e inglés
lib/          Datos y reglas sin interfaz: catálogo, filtros, agenda, paquetes, simulador, almacén
public/img/   Imágenes ya optimizadas
tests/        unit (reglas) y e2e (recorridos)
tools/        Cómo se generaron las imágenes
```

| Para cambiar | Archivo |
|---|---|
| Teléfono, dirección, correo y enlaces | `lib/negocio.ts` |
| Vestidos, colores, precios y descripciones | `lib/catalogo.ts` |
| Horario y horas de cita | `lib/fechas.ts` |
| Servicios, salones y tarifas del cotizador | `lib/paquetes.ts`, `lib/eventos.ts` |
| Textos | `content/es.ts`, `content/en.ts` |
| Fotografías | [tools/cgi/README.md](tools/cgi/README.md) |

Las decisiones visuales están en [DISENO.md](DISENO.md).

## Privacidad y seguridad

- Lo que se escribe se guarda solo en ese navegador (`localStorage`) y se borra desde «Qué es real».
- La política de seguridad de contenido (`next.config.ts`) impide que la página hable con otro dominio.
- No hay claves, variables de entorno, cookies, analítica ni llamadas a servicios.
- La cabecera `X-Robots-Tag` y la etiqueta `robots` piden a los buscadores que no la indexen. `robots.txt` no los
  bloquea a propósito: si no pueden entrar, tampoco leen esa orden.

## Vista previa en Vercel

El proyecto está listo, pero no está conectado ni desplegado. Para publicarlo solo como Preview:

1. En Vercel, crear un proyecto nuevo desde este repositorio, separado de cualquier otro.
2. En **Settings › Build and Deployment › Root Directory**, escribir `santoros-bridal`. La carpeta está por ahora solo en
   la rama de trabajo, así que el asistente inicial puede no mostrarla. Next.js se detecta solo y no hacen falta variables.
3. Subir cambios a una rama distinta de `main`: cada subida crea una Preview con su propia dirección.

`vercel.json` desactiva los despliegues automáticos de `main`, así que producción no se toca.

## De la demostración al producto

Lo que falta decidir o conectar con la tienda: catálogo, precios, tallas y fotografías reales; horario y
teléfono definitivos; salones, lista completa de servicios; pagos, reservas, cuentas del personal y base de
datos; política de cambios, impuestos y envíos; textos legales y revisión de accesibilidad con personas.
