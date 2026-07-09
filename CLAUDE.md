# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project purpose

Angular v20 demo app whose primary goal is to demonstrate **SSR + incremental hydration** using `@defer` blocks with `hydrate on viewport`. Product/style polish is secondary — the interesting code lives in `app.config.ts`, `products.html`, and `posts.html`, where deferred blocks are wired to hydrate independently instead of hydrating the whole page at once. Live demo: https://ng-v20-demo.netlify.app/posts (deployed on Netlify).

## Commands

```bash
npm start                              # ng serve, http://localhost:4200
npm run watch                          # ng build --watch --configuration development
npm run build                          # ng build (production by default), outputs to dist/ng-v20-demo-app
npm test                               # ng test (Karma + Jasmine, launches Chrome)
node dist/ng-v20-demo-app/server/server.mjs   # run the built SSR server directly (after npm run build)
```

Run a single spec file with Karma via the `--include` glob, e.g.:
```bash
ng test --include='**/products.spec.ts'
ng test --include='**/products-list.spec.ts'
```

There is no e2e framework configured (`ng e2e` is a no-op scaffold).

VS Code: `.vscode/launch.json` has a "ng serve (integrated browser)" config that runs `npm: start` and opens the editor's built-in browser — prefer this over spinning up a separate terminal when validating UI changes interactively.

## Architecture

### Dual entry points / SSR delivery
- `src/main.ts` — browser bootstrap.
- `src/main.server.ts` + `src/app/app.config.server.ts` — server bootstrap; merges the client `appConfig` with `provideServerRendering(withRoutes(serverRoutes))`.
- `src/app/app.routes.server.ts` — every route uses `RenderMode.Server` (full SSR on each request, no prerendering/SSG).
- `src/server.ts` — the actual Express-less request handler used both by the Angular CLI dev-server/build AND at runtime. It wraps `AngularAppEngine` in `netlifyAppEngineHandler` (used by Netlify's `@netlify/angular-runtime` adapter) and additionally starts a plain `node:http` server directly when run as the main module (`node dist/.../server.mjs`) — that's how `serve:ssr:*` works locally without Netlify.
- `netlify/functions/ssr.ts` is a **separate, older/manual** SSR handler using `renderApplication` directly — it is not part of the `src/server.ts` request path and duplicates that logic. Treat it as legacy/experimental rather than the source of truth for SSR behavior.
- Netlify deploy config: `netlify.toml` builds with `npm run build`, publishes `dist/ng-v20-demo-app/browser`, and uses the `@netlify/angular-runtime` build plugin (which is what actually wires up SSR functions on Netlify, independent of `netlify/functions/ssr.ts`).

### Hydration model
- `src/app/app.config.ts` enables `provideClientHydration(withIncrementalHydration())` — this is what allows individual `@defer` blocks to hydrate independently (e.g. `hydrate on viewport`) instead of the whole app hydrating in one pass.
- The hydration demo pattern used throughout: server-render content inside a `@defer` block, but pass `hydrate on viewport` (or `hydrate on ...` triggers) so client-side JS for that block only activates once it scrolls into view. See `src/app/products/products.html` and `src/app/posts/posts.html` for the canonical examples — both defer their list components this way and use `@placeholder` / `@loading` / `@error` sub-blocks.
- `src/app/components/products-list/products-list.ts` deliberately runs a heavy synchronous loop (`heavyComputation`, 2e9 iterations) in its constructor. This is intentional — it simulates expensive hydration/CPU cost to make the effect of deferred hydration visible, not a bug to "optimize away".

### Data layer — two deliberately different patterns
- **Products** (`src/app/services/products.ts`): uses Angular's `httpResource()` (signal-based resource API) against a static local JSON file (`public/data/products.json`). Consumed via `.value()`, `.isLoading()`, `.error()`, `.hasValue()` directly in templates — no manual subscription/state management.
- **Posts** (`src/app/services/posts.ts`): a classic manually-managed signal service — private writable signals + `.asReadonly()` getters, calling `jsonplaceholder.typicode.com/posts` via `HttpClient`, with hand-rolled pagination (`loadInitial`/`loadMore`, page/pageSize/hasMore signals). Infinite scroll is implemented in `src/app/components/posts-list/posts-list.ts` via a manual `IntersectionObserver` on a `#sentinel` element (only active when not in "preview" mode — see `previewMax` input, used to embed a capped posts list inside the products page).
- Both patterns are intentionally kept side-by-side as a comparison; don't unify them unless asked.

### Routing
- `src/app/app.routes.ts`: `''` redirects to `products`; `products` and `posts` are lazy-loaded standalone components via `loadComponent`. Note `create-skill` currently also points at the `Posts` component — this looks like a placeholder/copy-paste route, not a distinct feature.

### Styling
- Tailwind CSS v4 (via `@tailwindcss/postcss`) + daisyUI, configured in `src/styles.css` with the `synthwave` daisyUI theme. Several components additionally use bespoke sky-blue utility classes (`bg-sky-*`, `text-sky-*`) layered on top of daisyUI defaults for buttons/icons rather than daisyUI's own color tokens — match this existing convention for new UI rather than introducing daisyUI semantic colors.

### Shared types
- `src/app/interfaces.ts` holds the only shared domain types (`Product`, `Post`) — check here before redefining shapes locally.
