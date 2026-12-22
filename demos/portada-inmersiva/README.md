# Demo: portada inmersiva

Página aparte (HTML, CSS y WebGL2 sin dependencias). **No forma parte del sitio ni del build.** Verla: `python3 -m http.server -d demos/portada-inmersiva`.

- `app.js`: el arreglo `P` tiene los productos de ejemplo, `T` los tonos y `K` los tramos del scroll (en pantallas).
- `img/{p,l}-*.webp`: casa vertical (celular) y horizontal. Cada luz (cielo, sol, atardecer y tres lámparas) es una capa separada que el shader suma en tiempo real. `c1..c3`: lámparas recortadas. `scene.json`: escalas y posiciones.
- `fuentes-3d/`: escena procedural de Blender (`pip install bpy openexr pillow`, Python 3.13). `render.sh` genera los EXR (unos 13 min en 4 núcleos; las rutas apuntan a `/tmp/r`) y `prep.py` los pasa a WebP.
- Todo es ilustrativo: no representa el local ni productos en stock.
