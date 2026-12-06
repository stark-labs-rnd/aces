# @aces/i18n

Locales and UI strings.

- **Locales** come from `aces.config.ts` (`i18n.locales`); `locales` and `defaultLocale` are exported from `lib/locales.ts`.
- **UI strings** live in `locale/<locale>/<namespace>.json`. ACES ships `common`, `seo`, `components` and `errors`; add your own namespace by adding a JSON file (e.g. `locale/en-US/help.json`) in every locale folder.
- Read them with `getLocale(lang, "help")` on the server or `useGetLocale(lang, "help")` in client components.
