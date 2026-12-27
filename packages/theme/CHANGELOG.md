# Changelog

All notable changes to `@nattawut-su/theme-benthic` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Security

- Behavior change for menus and routing. Use a single leading slash for `to`, `Link` and `navigate`. Move absolute HTTP(S) destinations to `url`. Invalid or mixed destinations lose links and commands and are skipped by Spotlight. Blank targets now include `noopener noreferrer`.
- Normalize runtime layout updates before applying configuration locks.

### Added

- Optional `nonce` on BenthicProvider (core and Next.js) for Mantine styles and overlay scroll locks. Showcase supports report-only and enforced CSP.

### Changed

- Moved static layout and configurator styles into the components layer of `styles.css`.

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
