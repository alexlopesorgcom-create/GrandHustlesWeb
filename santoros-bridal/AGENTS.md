# Reglas de este prototipo

- Es una demostración: sin pagos, reservas, bases de datos, analítica ni llamadas a otros dominios. La CSP de `next.config.ts` lo hace cumplir.
- «Prototipo desarrollado por SHINOVARE» se ve siempre, también en diálogos y al imprimir.
- Todo precio lleva «Precio de muestra» y toda fotografía grande, «Imagen ilustrativa».
- No se inventan datos de la tienda, testimonios ni marcas. Los datos públicos viven en `lib/negocio.ts`.
- Cada texto existe en `content/es.ts` y `content/en.ts`. Cada interacción tiene su prueba en `tests/e2e`.
- Antes de entregar: `npm run typecheck && npm run lint && npm test && npm run build && npm run test:e2e`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
