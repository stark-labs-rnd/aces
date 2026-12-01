---
name: aces-optimization
description: Add Contentful Optimization (personalization) to this ACES site, or optimize more components. Installs the Optimization SDK and preview panel, wires the layout and proxy, and turns optimization on for the components the user picks. Use when the user says "add Optimization", "add personalization", "personalize <component>", or "set up Contentful Personalization". Frontend only: never creates audiences or experiences.
---

# Add Contentful Optimization to an ACES site

Contentful Optimization = the Contentful Personalization product, used through the
Optimization SDK (`@contentful/optimization-nextjs`). Call it **Optimization** in
code, docs and messages.

## Hard rules

- **Frontend only.** Never create audiences, experiences or demo content (that is
  harness work). The only Contentful writes are the `nt_experiences` field on
  optimized content types and its appearance (the Contentful Personalization
  app editor), and only when the user's space is the target.
- **Ask before acting** (step 1). Don't guess components or credentials.
- **Flicker-free.** Live-site variants are resolved on the server
  (`RequestOptimizedEntry`, `hydration: "preserve-server"`). Never wrap optimized
  content in a `Suspense` fallback, never resolve variants in a client effect on
  the live site, never render baseline-then-swap.
- Use the CLI first; edit files by hand only where this project differs from
  the template (step 3).

## 1. Ask (one message)

1. "Is the **Contentful Personalization** app installed on the space? Install it
   from the Marketplace if not." No keys are needed: the Optimization SDK uses
   the site's own Contentful space and environment (`NEXT_PUBLIC_CF_SPACE` /
   `NEXT_PUBLIC_CF_ENVIRONMENT`). Don't use the Client ID / `main` from the
   app's SDK keys screen; that is the legacy API and returns 404.
2. "Which components should be optimized?" List the components from
   `aces.config.ts` that are in a page body, and mark the ones that already have
   `optimization: true`.
3. If the user's Contentful space should get the `nt_experiences` fields now
   (default yes when `.env.local` has a management token).

## 2. Install (or extend)

Not installed yet (`features.optimization` is false or
`src/libs/features/lib/optimization/server.ts` is missing):

```bash
pnpm aces optimization add --components "Hero,Lockup" --yes
# add --no-model to skip the Contentful field; --consent required to wait for a consent banner
```

Already installed, more components:

```bash
pnpm aces component add-optimization Hero Lockup        # --no-model to skip Contentful
pnpm aces component remove-optimization Lockup
```

New components: `pnpm aces component add "<Name>" --optimization`.

Buttons and navigation / rich-text links are nested components (`nested: true`
in aces.config.ts): `pnpm aces component add-optimization Button Hyperlink`.

## 3. Check the integration points (modified builds)

The installer replaces the files in `src/libs/features/lib/optimization/`. They
are used from three places; if this project changed them, re-add the hooks:

- `src/app/layout.tsx`: page content (not header/footer) wrapped in
  `<OptimizationRoot preview={isEnabled} lang={lang}>…</OptimizationRoot>`
  imported from `@aces/optimization/root`.
- `src/proxy.ts`: `export const proxy = withOptimization(<existing proxy>)` from
  `@aces/optimization/proxy`.
- `tsconfig.json` paths: `"@aces/optimization/*": ["./src/libs/features/lib/optimization/*"]`.
- The registry is generated: `pnpm aces sync --check` must pass. Optimized
  components appear as `optimizedServer(...)` / `optimizedClient(...)` in
  `src/libs/cf/registry/{server,client}.ts`.

Components rendered **outside** the registry (directly in a custom page or
inside another component) are not optimized automatically. Wrap them where
they render:

```tsx
import { optimizedServer } from "@aces/optimization/wrap-server";
import { cfServerComponents } from "@aces/cf/registry/server";
const OptimizedHero = optimizedServer(CfHeroServer, cfServerComponents);
// <OptimizedHero id={heroId} lang={lang} preview={isEnabled} />
```

`"use client"` files must import cf components by path
(`@aces/cf/lib/cf-image/render`), not from the `@aces/cf` barrel, or server-only
Optimization code ends up in the browser bundle (build error about
`next/headers` or `server-only`).

## 4. Verify

```bash
pnpm typecheck && pnpm lint && pnpm build
pnpm aces doctor     # Optimization, Personalization app, nt_experiences fields
```

Personalization on the live site needs the **published** entry to carry the
experience: publish both the experience and the entry it is attached to
(the live site reads the Delivery API). In Draft Mode the page renders in the
browser from the Preview API, so variants appear after the SDK starts there;
that is preview-only.

Profile-based audiences (e.g. "a page view with UTM campaign X") stay on for
that visitor. In Draft Mode the preview panel's **Reset Profile** starts over
as a new visitor (ACES hooks it to reset the SDK profile, not only the panel's
overrides, and drops `utm_*` from the URL first). Outside Draft Mode, use a
private window.

Troubleshooting: "Experience API request … may not be retried" with a 404
means the browser sent a visitor id from another space (the `ctfl-opt-aid`
cookie is shared by every site on the host, e.g. two dev servers on
localhost). The Optimization proxy (`withOptimization` in `src/proxy.ts`) checks
unknown ids once and drops foreign ones; if the error appears, check that
`src/proxy.ts` still wraps the app proxy with it. To keep two local builds
apart, open one on `127.0.0.1` instead of `localhost`.

Then tell the user how to test: create one audience + experience in
Contentful Personalization on an optimized entry, open the page in Live Preview,
and switch variants in the Optimization preview panel. On the live site the
variant is in the first HTML (view source), with no flash of the baseline.
