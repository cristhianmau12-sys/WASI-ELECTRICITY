# Demo: portada inmersiva

Página aparte (HTML, CSS y WebGL2 sin dependencias). **No forma parte del sitio ni del build.** Verla: `python3 -m http.server -d demos/portada-inmersiva`.

- `portada.js`: portada con la esquina del local (`END`, `ON`: tiempos del atardecer y del encendido). El rayo se toca para apagar y encender.
- `app.js`: navegación de productos con la lámpara.  el arreglo `P` tiene los productos de ejemplo, `T` los tonos y `K` los tramos del scroll (en pantallas).
- `img/{p,l}-*.webp`: casa vertical (celular) y horizontal. Cada luz (cielo, sol, atardecer y tres lámparas) es una capa separada que el shader suma en tiempo real. `c1..c3`: lámparas recortadas. `scene.json`: escalas y posiciones.
- `fuentes-3d/`: escena procedural de Blender (`pip install bpy openexr pillow`, Python 3.13). `render.sh` genera los EXR (unos 13 min en 4 núcleos; las rutas apuntan a `/tmp/r`) y `prep.py` los pasa a WebP.
- `fuentes-3d/esquina.py`: la esquina, modelada a ojo desde `fotos-reales/` (medidas estimadas). `render-esquina.sh` y `prepv.py` generan `img/vp-*` y `img/vl-*`. `atlas.py` dibuja los empaques genéricos (`atlas.png`) y los afiches sin texto del vecino (`afiche.png`). Letras: Montserrat (licencia en `OFL-Montserrat.txt`).
  - Tomado de las fotos: franja y juntas, letras corpóreas, casita con borde blanco, columnas, vanos, brazos de luz, losa manchada, palmera, semáforo, tacho, bordillo y pasto; adentro, mostradores de vidrio, tablero de herramientas, rollos de cable, parlante, caballetes, tablero azul y pared amarilla.
  - Licencias: el semáforo está corrido unos dos metros hacia la esquina para que no tape "WASI"; las cajas no llevan marcas; medidas y ubicación exacta del interior son aproximadas; el panel solar en la vidriera es una interpretación; no hay personas ni vehículos.
- Todo es ilustrativo: no representa el local ni productos en stock.
