# Changelog

## [Unreleased]

### Fixed
- Root layout reads the locale from a middleware header (no sync `params` on the root layout).
- Middleware remembers the locale in a cookie, forwards it as `x-aces-locale`, keeps the query string on `/en-US` redirects, and skips static files.
- Fonts are referenced through CSS variables to avoid Emotion hydration mismatches.
- Draft routes redirect with the locale prefix.
- Live Preview re-fetches the page on save so new Page Body blocks appear.
- SEO social image handles the GraphQL asset shape.
- `/api/draft/entries` no longer echoes the preview secret.
- `vite.config.ts` only inlines `NEXT_PUBLIC_*` vars into public scripts.
- Added missing `@mui/system` and `@types/react-transition-group`.

### Added
- CSP `frame-ancestors` for Contentful Live Preview.
