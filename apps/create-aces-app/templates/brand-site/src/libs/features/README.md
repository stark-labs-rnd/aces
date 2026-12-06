# @aces/features

Feature components with compound behaviour, built from `@aces/ui` primitives
and the cf components:

- **App shell**: header, footer, drawers. `getAppShell(appId, preview, lang)`
  returns the Apps entry data (logos, navigations, socials, copyright);
  `HeaderServer` / `FooterServer` take `render={(shell) => …}` for a custom
  layout (server only) and `surface` for their band.
- **Articles** (listing, cards, filters, featured, related), **Search**
- **Navigations**, **Breadcrumbs**, **Pagination**
- **Draft Mode**, **Metadata**, **Page Body**, **Optimization**

Like the cf components, features carry structure and `data-slot` hooks; their
look is in `src/styles/skin/` (`site-header.css`, `site-footer.css`,
`navigation.css`, `articles.css`, `search.css`, …). See *Restyling* in
`AGENTS.md`.
