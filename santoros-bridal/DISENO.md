# Dirección de arte

**La idea.** Quinceañera se escribe con eñe. Su virgulilla es un hilo dorado que entra en la portada, borda la
tilde y sigue cosiendo el resto del sitio: subraya enlaces, marca dónde estás, une paradas y ata la invitación.

**De día se elige, de noche se baila.** La tienda vive en un taller claro, marfil y champán. La portada, los
eventos y los paquetes ocurren de noche, en negro, a la luz de las velas. El encaje es la frontera entre ambos.

## Principios

1. El dorado es hilo, nunca relleno. Solo aparece en líneas y puntadas.
2. El vestido manda. Las pantallas enseñan primero la prenda y después hablan.
3. Los controles salen del taller: retazos cortados en zigzag, cinta métrica, carretes, papel de patrón,
   etiquetas tejidas, punto de cruz para lo elegido.
4. Se le habla a ella, de tú, con frases cortas y sin superlativos.
5. Lo simulado se dice en el mismo sitio donde aparece.

## Sistema

| Papel | Día | Noche |
|---|---|---|
| Fondo | marfil `#f5eee2` | negro cálido `#0b0807` |
| Fondo de apoyo | arena `#ebdfcd` | `#18120e` |
| Texto | tinta `#1c1612` | marfil `#f5eee2` |
| Texto secundario | `#5d5044` | `#c0b29d` |
| Hilo | dorado viejo `#a67f3e` | dorado claro `#d8b573` |

- **Letra.** Ibarra Real Nova, una romana española del siglo XVIII, para titulares y lectura. Albert Sans para
  controles y datos. Ambas son libres (SIL OFL) y se sirven desde el propio sitio.
- **Movimiento.** Una escena mayor: el vestido que gira. El resto responde a una acción: la cámara viaja al
  detalle, la foto de la tarjeta crece hasta la ficha, la cuadrícula se reacomoda, las cifras ruedan. Sin
  librerías: View Transitions, Web Animations y CSS.
- **Entre páginas.** Viaja un solo vestido, por encima de las dos páginas y por debajo de la cabecera. El menú y la
  bolsa siguen puestos hasta que llega la página nueva y, si tarda, el hilo cose la palabra pulsada. Al cambiar de
  idioma solo se funden las palabras. El orden de las capas está en `app/globals.css`, y
  `tests/e2e/transiciones.mjs` lo vigila.
- **Movimiento reducido.** El vestido no gira solo, nada entra deslizándose y todo el contenido está a la vista.
  El mando manual sigue funcionando.
- **Accesibilidad.** Contraste AA en textos, foco visible, teclado completo, objetivos de 44 px en móvil, y el
  color nunca es la única señal.

## Lo que se evita

Mayúsculas espaciadas sobre cada título, tarjetas redondeadas iguales, degradados decorativos, numeración sin
orden real, dorado metálico de fondo, testimonios o cifras inventadas.
