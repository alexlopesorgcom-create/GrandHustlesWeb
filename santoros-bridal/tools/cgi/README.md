# Fotografía generada por computadora

Todas las imágenes de vestidos y salones del prototipo salen de estos programas. Son modelos 3D propios
renderizados con Blender (Cycles): no hay fotos de terceros, ni de la tienda, ni imágenes de otras marcas.

```bash
python3.11 -m venv venv && . venv/bin/activate
pip install -r requirements.txt
./render.sh
```

| Archivo | Qué hace |
|---|---|
| `lace.py` | Dibuja encajes, bordados y la greca charra como texturas vectoriales |
| `core.py`, `sim.py` | Mallas, pliegues de tela y aleatoriedad controlada |
| `mats.py` | Tul, satén, organza, encaje, metal, cera, yeso |
| `pieces.py` | Corpiños, mangas, faldas, volantes, flores, capas, perlas |
| `gowns.py` | Los doce vestidos, armados con esas piezas |
| `studio.py` | Estudio de día y ajustes de render |
| `night.py` | Salón de noche y giro completo de la portada |
| `layers.py`, `comp.py` | Capas separadas para el simulador del atelier |
| `pared.py` | Color de la pared a los lados del simulador (`components/atelier/pared.ts`) |
| `decor.py`, `venues.py` | Mesas, candelabros, pastel, corona y los salones |
| `batch_cat.py`, `sheet.py` | Lotes del catálogo |
| `exportar.py` | Revelado y exportación a AVIF y WebP |

## Cambiarlas por fotos reales

No hace falta tocar código. Basta con guardar cada foto en `public/img/vestidos` con el mismo nombre:
`<vestido>-<color>-<vista>-<ancho>.avif` (anchos 480, 810 y 1080, proporción 3:4) y una copia
`-810.webp`. Las vistas son `front`, `side`, `back`, `bod` y `hem`. Los primeros planos (`bod`, corpiño, y `hem`, bajo)
llevan además el ancho 1620. Los salones van en `public/img/eventos`.
Después hay que retirar el rótulo «Imagen ilustrativa» de los textos (`comun.ilustrativa` en `content/`).
