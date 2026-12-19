# Imágenes WOW (Nano Banana) — `public/img/wow/`

Generadas con Nano Banana a partir de fotos reales. Cada imagen está en `-1920.webp` (escritorio) y `-960.webp` (celular). Todas están en 16:9: en celular, recortar con `object-position`, sin deformar. Las tomas de cada secuencia tienen **encuadre idéntico** (verificado superponiéndolas), así que se pueden fundir con el scroll sin saltos.

## 1. Hero: la fachada que se enciende
| Archivo | Estado |
|---|---|
| `hero-1-letrero` | solo el letrero encendido, local en penumbra |
| `hero-2-encendido` | todo encendido (versión principal) |
| `hero-2b-encendido-alt` | variante con algo más de luz |
| `capa-cielo`, `capa-edificio` (con transparencia), `capa-vereda` (con transparencia) | capas para el parallax, alineadas con `hero-2-encendido` |

- No hay toma "todo apagado". Simularla con `hero-1-letrero` bajo un velo azul marino y `filter: brightness()` animado.
- Uso sugerido: hero fijado (pin). El scroll funde letrero → encendido (opacity) con un destello SVG o CSS sobre el letrero, y las capas se separan levemente (cielo más lento, vereda más rápida). En celular, el efecto es más corto.
- **Interior del local**: Gemini redibujó el interior a partir de la foto real. La disposición coincide (pared amarilla, vitrinas, escalera, heladera), pero los productos son inventados. Por la regla de no simular el interior, ponerle a las aberturas un degradado oscuro o un leve desenfoque (máscara SVG o CSS) para que el foco esté en la fachada y el letrero. El titular puede ir sobre esa zona.
- El poste del semáforo tapa la "A" de WASI en el letrero derecho, igual que en la foto real.

## 2. Productos "explotados" (categorías o destacados)
Pares armado y en piezas: `prod-foco` / `prod-foco-piezas`, `prod-breaker` / `prod-breaker-piezas`, `prod-toma` / `prod-toma-piezas`, y además `prod-cable` (corte del cable). Son genéricos, sin marca, sobre fondo azul marino de marca. **Siempre llevan la etiqueta "Ejemplo"** y nunca se presentan como stock real.
- Uso sugerido: al entrar en pantalla (o al pasar el dedo o el mouse), fundido de armado → piezas con un leve `scale` y `translate`. Es la ilustración de "lo que hay adentro" de cada categoría.

## 3. Casa solar de día a noche
`solar-0-dia` → `solar-1-atardecer` → `solar-2-noche`, con el mismo encuadre de la instalación real (persona real del techo).
- Uso sugerido: bloque "La casa que se enciende". El scroll funde día → atardecer → noche y las ventanas encendidas cierran con el botón para cotizar un sistema solar. Puede convivir con el SVG actual o reemplazarlo.

## 4. Comunidad
`campo-amanecer`: instalación real en una comunidad, con neblina al amanecer. Se recortó la marca de agua de la cámara. Para la página de Energía solar ("Hasta dónde llegamos").
