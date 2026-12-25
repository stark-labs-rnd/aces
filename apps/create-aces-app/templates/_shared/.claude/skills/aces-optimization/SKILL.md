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
- **App-owned, per component.** Each optimized component queries its own
  experiences (GraphQL) and wraps its own render; there is no registry wrapper
  and no contentful.js read on the live site.
- **Flicker-free.** Live-site variants are resolved on the server
  (`OptimizedBlock` → `RequestOptimizedEntry`, `hydration: "preserve-server"`). Never wrap optimized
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

## 3. What the CLI writes (and how to do it by hand)

Optimization is **app-owned and per component**: each optimized component
fetches its own experiences in its own query and resolves its own variant.
`add-optimization` edits the component's files; every added line is marked
`aces:optimization`, and `remove-optimization` takes them out again. When the
CLI can't place an edit (a modified component), it prints "By hand: …"; make
the same edit:

**Block components** (in a page body), in `src/libs/cf/lib/cf-<name>/`:

- `services.ts`: the entry query selects the experiences.
  ```ts
  import { NtExperienceFragment } from "@aces/optimization/fragments"; // aces:optimization
  export const HeroQuery = gql\`
    \${NtExperienceFragment} # aces:optimization
    query (…) {
      hero(id: $id, preview: $preview, locale: $locale) {
        ntExperiencesCollection(limit: 5) { items { ...NtExperience } } # aces:optimization
        …
  ```
- `server.tsx` (live site; `index.tsx` in projects from before 1.4): the render is wrapped; the SDK picks the variant on
  the server and a variant renders through its own component by entry ID.
  ```tsx
  import { OptimizedBlock } from "@aces/optimization/block-server"; // aces:optimization
  return (
    <OptimizedBlock data={data} id={id} lang={lang} preview={preview}>
      <CfHero … />
    </OptimizedBlock>
  );
  ```
- `client.tsx` (Draft Mode): the same with `OptimizedBlockClient` from
  `@aces/optimization/block-client` and the live-updated data
  (`data={updatedData}`).

**Nested components** (`nested: true`: Button, Hyperlink): the shared fragment
in `src/libs/clients/contentful/lib/queries/component-queries.tsx` selects the
experiences with the variants' fields inline, and the render calls
`useOptimizedNested` (already in `CfButtonUI`, `CfHyperlinkUI` and the navigation):
```graphql
fragment Button on Button {
  ntExperiencesCollection(limit: 2) { items { ...NtExperience ntVariantsCollection(limit: 3) { items { ... on Button { ...ButtonFields } } } } } # aces:optimization
  ...ButtonFields
}
```
Keep these limits: Contentful caps GraphQL query complexity at 11000 and the
header query multiplies menu items × experiences × variants. Parents that pass
Button / Hyperlink fields one by one must also pass
`ntExperiencesCollection={item.ntExperiencesCollection}`.

**The field must exist first.** These queries select `ntExperiencesCollection`,
so the content type needs the `nt_experiences` field (the CLI adds it unless
`--no-model`; `aces setup` adds it for optimized components after importing
the model). Without it the query fails and the component renders its skeleton;
`aces doctor` reports it.

Other integration points, if this project changed them:

- `src/app/layout.tsx`: header, page and footer wrapped in
  `<OptimizationRoot preview={isEnabled} lang={lang}>…</OptimizationRoot>` from
  `@aces/optimization/root`.
- `src/proxy.ts`: `export const proxy = withOptimization(<existing proxy>)` from
  `@aces/optimization/proxy`.
- `tsconfig.json` paths: `"@aces/optimization/*": ["./src/libs/features/lib/optimization/*"]`.

`"use client"` files must import cf components by path
(`@aces/cf/lib/cf-image/render`), not from the `@aces/cf` barrel, or server-only
Optimization code ends up in the browser bundle (build error about
`next/headers` or `server-only`).

## 4. Verify

```bash
pnpm typecheck && pnpm lint && pnpm build
pnpm aces doctor     # Optimization, component code vs config, Personalization app, nt_experiences fields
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

Troubleshooting: a newly published experience (or a fresh Personalization app
install) takes about a minute to reach the Experience API. Until then the
audience shows as active in Contentful but visitors get the baseline; the
Experience API returns `experiences: []`. Wait and reload; nothing in the site
needs to change.

Troubleshooting: every Experience API call answers 404 `ERR_CONFIG_NOT_FOUND`
(pages show default content): the environment's connection to a data bucket
isn't live. `aces doctor` proves it with one real page event (its "Experience
API" row fails). Re-save the same connection in the Personalization app's
configuration (no change needed) and check again after a minute; a connection
that stays 404 for more than a few minutes rarely goes live by itself.

Troubleshooting: "Experience API request … may not be retried" with a 404
means the browser sent a visitor id from another space (the `ctfl-opt-aid`
cookie is shared by every site on the host, e.g. two dev servers on
localhost). The Optimization proxy (`withOptimization` in `src/proxy.ts`) checks
unknown ids (a 404 is retried once after `VISITOR_RECHECK_DELAY_MS`, for a
profile created moments ago) and drops foreign ones; if the error appears, check that
`src/proxy.ts` still wraps the app proxy with it. To keep two local builds
apart, open one on `127.0.0.1` instead of `localhost`.

Then tell the user how to test: create one audience + experience in
Contentful Personalization on an optimized entry, open the page in Live Preview,
and switch variants in the Optimization preview panel. On the live site the
variant is in the first HTML (view source), with no flash of the baseline.
