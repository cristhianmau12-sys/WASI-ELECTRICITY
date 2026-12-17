# AGENTS.md

**Leer primero [`CLAUDE.md`](CLAUDE.md)**: qué es WASI, stack, comandos, estructura, convenciones, reglas de contenido (no inventar datos), estado de los PRs, plan pendiente y forma de trabajo. Vale para cualquier asistente (Claude, Cursor, Copilot, Codex).

> **REGLA OBLIGATORIA PARA TODO AGENTE DE IA (Claude, Codex, Cursor, Copilot u otro):**
> 1. Cada cambio que hagas se anota en [`docs/BITACORA.md`](docs/BITACORA.md), en el mismo commit o PR: fecha, agente/herramienta, rama/PR, qué cambió, archivos tocados, por qué, y pendientes o riesgos. Sin excepciones, por chico que sea.
> 2. Si el cambio afecta el contexto (convenciones, estructura, estado de PRs, plan), actualizá también `CLAUDE.md`.
> 3. Antes de empezar, leé las últimas entradas de la bitácora para saber qué hicieron los otros agentes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
