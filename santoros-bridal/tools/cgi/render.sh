#!/usr/bin/env bash
# Genera toda la colección. Es reanudable: lo que ya existe en fin/ no se repite.
# Con cuatro núcleos y sin GPU tarda unas horas; se puede interrumpir y volver a lanzar.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p tex fin/cat fin/ev fin/spin fin/lay

# 1. Encajes y grecas vectoriales que sirven de textura
[ -f tex/hem.png ] || python lace.py
ln -sf ../tex/hem.png fin/hem.png

# 2. Catálogo: frentes, colores y vistas
python batch_cat.py front
python batch_cat.py var
python batch_cat.py views

# 3. Portada: salón de noche, vestido de frente y vuelta completa
[ -f fin/plate.png ] || python night.py plate 2400 1500 40 fin/plate.png
[ -f fin/plate-m.png ] || python night.py platem 1080 1688 40 fin/plate-m.png
[ -f fin/hero.png ] || python night.py one 8 2400 1500 24 1.0 fin/hero.png
python night.py spin 40 1600 1000 14 fin/spin

# 4. Capas del atelier (luz y brillo por separado, para teñirlas en el navegador)
python layers.py 900 16 1 fin/lay

# 5. Escenas de eventos
for escena in "entrada 1200 1500" "arcos 2560 1600" "vals 1500 1500" "patio 2560 1600" "mesa 1920 1200" \
  "corona 1600 1000" "pastel 1200 1500" "negro 2560 1600" "jardin 2560 1600"; do
  read -r nombre ancho alto <<<"$escena"
  [ -f "fin/ev/$nombre.png" ] || python venues.py "$nombre" "$ancho" "$alto" 24 "fin/ev/$nombre.png"
done

# El primer salón, también en vertical para el teléfono
[ -f fin/ev/arcos-v.png ] || python venues.py arcos 1080 1800 24 fin/ev/arcos-v.png

# 6. Formatos web (AVIF y WebP por anchos)
python exportar.py fin ../../public/img
