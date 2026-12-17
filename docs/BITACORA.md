# Bitácora de cambios

Registro obligatorio de **cada** cambio hecho por un agente de IA (Claude, Codex, Cursor, Copilot) o por una persona. La entrada más nueva va arriba. Ver la regla en `CLAUDE.md`.

Formato:

```
## AAAA-MM-DD · Agente/herramienta · rama (PR N)
- Qué cambió:
- Archivos:
- Por qué:
- Pendientes / riesgos:
```

Las entradas anteriores al 2026-12-17 están resumidas en la tabla de PRs de `CLAUDE.md` (PR 1 a 5).

---

## 2026-12-17 · Claude Code · `claude/project-thread-avzyxf` (PR 7)
- Qué cambió: 11 productos nuevos en el catálogo tomados de fotos del Facebook del negocio (reflectores LED, panel LED Sylvania 40 W, foco con sensor, tubo LED, reflector solar, controladores e inversores solares, gabinete para medidor, Siemens LOGO!, prensaestopas, escaleras). Categorías Tableros y protecciones, Herramientas y Accesorios pasan a `verified: true`. "También te puede interesar" prioriza la misma categoría.
- Archivos: `src/data/catalog.ts`, `src/app/(sitio)/producto/[slug]/page.tsx`.
- Por qué: mostrar productos reales del negocio en vez de categorías vacías.
- Pendientes / riesgos: sin precios ni fotos de producto (las capturas eran miniaturas); datos ilegibles como "Por confirmar"; marcas dudosas (PowEST, Edison) a confirmar con el dueño.

## 2026-12-17 · Claude Code · `claude/project-thread-82hjdj` (PR 6)
- Qué cambió: contexto del proyecto para cualquier agente de IA; regla obligatoria de anotar cada cambio en esta bitácora y de actualizar `CLAUDE.md` cuando cambie el contexto.
- Archivos: `CLAUDE.md` (nuevo), `AGENTS.md` (enlace a `CLAUDE.md` + regla), `docs/BITACORA.md` (nuevo).
- Por qué: que Claude, Codex u otros arranquen con el contexto y que todo cambio quede registrado para poder supervisarlo.
- Pendientes / riesgos: solo documentación. Mantener al día "Estado actual" y "Plan pendiente" de `CLAUDE.md`.
