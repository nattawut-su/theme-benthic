# Changelog

All notable changes to `@nattawut-su/theme-benthic` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.1] - 2026-12-28

### Fixed

- Prevented SSR theme/topbar FOUC in Next.js App Router by adding `getBenthicHtmlProps(config?)` and extending `BenthicColorSchemeScript` in `@nattawut-su/theme-benthic/server` with `defaultTheme`, `defaultTopbarStyle`, `storageKey`, and `lockedConfig` to set `data-theme-preset` and `data-topbar-style` before first paint.
- When unlocked (or partially locked), the pre-hydration inline script safely reads and validates `theme` and `topbarStyle` from `localStorage`, skips `localStorage` when fully locked, derives `forceColorScheme` when `lockedConfig.colorScheme` is `true`, escapes serialized script values, and applies the supplied CSP `nonce` to all rendered `<script>` tags.
- Prevented `BenthicProvider` (`LayoutBridge`) from overwriting pre-hydration `data-theme-preset` / `data-topbar-style` attributes back to defaults before initial `configStorage.load()` completes.
- Added unlayered `:root[data-theme-preset='...']` `--mantine-primary-color-*` rules to `styles.css` so primary accent tokens match the pre-hydration preset before Mantine regenerates its runtime stylesheet.
- Re-exported `DEFAULT_STORAGE_KEY` from `@nattawut-su/theme-benthic/server`.

## [0.2.0] - 2026-12-27

### Added

- Added an optional `nonce` prop to `BenthicProvider` in both the core and Next.js entry points. Mantine styles and overlay scroll locks use the initial document nonce across client-side navigation.
- Added a [security guide](https://github.com/nattawut-su/theme-benthic/blob/v0.2.0/docs/security.md) covering menu migration, theme storage, backend data, rich text, Docker deployment and CSP rollback.

### Changed

- **Menu migration** — Use root-relative paths with a single leading slash for `to`, `useRouting().Link` and `navigate`. Change `users` to `/users` and move absolute HTTP(S) destinations to `url`. Specify only one destination per item. HTTP remains supported for intranet links.
- Moved static layout and configurator styles into the components layer of `styles.css`.

### Security

- All six menu modes, nested menus, flyouts and Spotlight now reject ambiguous URLs, including scheme-relative links, embedded credentials, raw whitespace, control characters and backslashes. External destinations require HTTP or HTTPS, blocking schemes such as `javascript:`, `data:` and `file:`.
- Invalid menu items are disabled without an `href` or executable command. Spotlight omits them. Native, Next.js and custom routers reject invalid internal paths before navigation. Development warnings omit the rejected URL.
- Links with `target="_blank"` now include `noopener noreferrer` and preserve other safe `rel` values.
- Runtime layout updates now fall back to the previous value for invalid fields before applying `configLocked` rules.

### Showcase & Infrastructure

- HTML and API responses now set `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` and a restrictive `Permissions-Policy` even when CSP is off. Clipboard and fullscreen remain available. Removed `X-Powered-By`.
- Production defaults to `CSP_MODE=report-only`. Development and tests default to `off`. Dynamic rendering supports switching to `enforce` or rolling back to `report-only` without rebuilding. With CSP enabled, each HTML response gets a fresh nonce and `Cache-Control: private, no-store`. Mantine inline style attributes remain allowed.
- Production file selection now previews names and sizes locally. POST `/api/upload` returns 404 before reading the body. Development accepts up to five files, 5 MiB each and 10 MiB per request including multipart overhead. The handler checks both declared and streamed sizes.
- Docker builder and runner stages now share the `CSP_MODE` build argument, defaulting to `report-only`. The non-root standalone runner accepts a runtime override. Expanded `.dockerignore` to exclude nested environment files, registry configuration, credentials, private keys and local caches.

## [0.1.0] - 2026-12-27

### Added
- **Mantine v10 Theme & Presets**: 6 OKLCH presets (`benthic`, `teal`, `indigo`, `green`, `orange`, `pink`), UI scale (`12`–`16`), border radius (`xs`–`xl`), and `createBenthicTheme()` targeting Mantine v10 peer dependencies (`^10.0.0-alpha.1`).
- **Responsive Layout Shell**: `Layout`, `AppTopbar`, `AppSidebar`, `AppHorizontalMenu`, `AppMenu`, `AppMenuitem`, `AppFooter`, `AppConfig`, and `AppSpotlight` (`Ctrl+K` / `/`) supporting 6 menu types (`static`, `overlay`, `slim`, `slim-plus`, `horizontal`, `inline`) with legacy `'mini'` → `'slim'` migration.
- **Framework-Agnostic & Next.js Entrypoints**:
  - `@nattawut-su/theme-benthic` for React + Vite (with pluggable `BenthicRouter` adapter and `useRouting()`).
  - `@nattawut-su/theme-benthic/next` with Next.js App Router pre-wired `BenthicProvider`.
  - `@nattawut-su/theme-benthic/server` RSC-safe `BenthicColorSchemeScript`, `BENTHIC_COLOR_SCHEME_KEY`, `mantineHtmlProps`, `DEFAULT_LAYOUT_CONFIG`, and `normalizeLayoutConfig`.
- **Split Layered CSS Exports**: `@nattawut-su/theme-benthic/styles.css` (works with or without Tailwind) and opt-in `@nattawut-su/theme-benthic/tailwind.css` (Tailwind CSS v4 `@theme inline` + `@custom-variant dark` bridge).
- **Backend Persistence & Manual Save Mode**: pluggable sync/async `configStorage` (`load`, `save`, `remove?`), `configStorage={null}`, serial coalescing save queue, pessimistic `resetLayoutConfig()`, `reloadLayoutConfig()` / `storageKey`-triggered reload, `onConfigChange` / `onConfigReset` / `onStorageError` callbacks, and opt-in `configSaveMode="manual"` (`Save Changes`, `Discard`, `Reset to Defaults`, and `AppTopbar` unsaved indicator).
- **Single-Theme & Partial Theme Locking (`configLocked`)**: full (`true`) and per-field (`Partial<Record<keyof LayoutConfig, boolean>>`) locking enforced across `BenthicProvider` (`forceColorScheme`), `AppConfig`, `AppTopbar`, and `AppSpotlight`.
- **Developer & AI Documentation**: full JSDoc emitted into `.d.ts` declarations, API Reference tables in `README.md`, and `llms.txt` bundled with the package.
