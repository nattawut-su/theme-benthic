# Benthic React Theme

The private pnpm workspace `theme-benthic-monorepo` contains **@nack/theme-benthic** — a React theme library with optional Next.js App Router integration built natively on **Mantine v10 Alpha (`10.0.0-alpha.1`)** with full **Tailwind CSS v4** hybrid CSS Cascade Layers compatibility — alongside a full Next.js 16 showcase application (`@nack/showcase`).

| การใช้งาน | แหล่งนำเข้า `BenthicProvider` | การเปลี่ยนหน้า |
| --- | --- | --- |
| React รวมถึง React + Vite | `@nack/theme-benthic` | ใช้ลิงก์เบราว์เซอร์ หรือส่ง `router` สำหรับ SPA |
| Next.js App Router | `@nack/theme-benthic/next` | เชื่อมกับ Next.js อัตโนมัติ |

ทั้งสองแบบใช้ `Layout` จาก `@nack/theme-benthic` และโหลด `@nack/theme-benthic/styles.css` ครั้งเดียว ดู [ตัวอย่าง React Router และวิธีย้ายแพ็กเกจ](packages/theme/README.md)

## Features

- **Mantine v10 `AppShell` Layout**: Ready-to-use `Layout`, `AppTopbar`, `AppHorizontalMenu`, `AppSidebar`, `AppMenu`, `AppMenuitem`, `AppFooter`, `AppConfig`, and `AppSpotlight` built purely with Mantine Style Props + standard CSS (consumers do not need Tailwind `@source`).
- **6 Menu Types**: `static` (collapsible desktop sidebar), `overlay` (slide-over drawer), `slim` (narrow icon rail with `Tooltip` labels and `Menu` flyouts), `slim-plus` (icon + visible label rail with flyouts), `horizontal` (horizontal menu bar underneath the topbar), and `inline` (single-row horizontal navigation inside the topbar).
- **Runtime Theme Configurator with Persistence**: Switch between **6 OKLCH color presets** (custom deep-sea `benthic` + Mantine v10 `teal`, `indigo`, `green`, `orange`, `pink`), **Light / Dark / Auto color scheme**, **Brand / Surface topbar style**, **UI scale (`12`–`16`)**, **Border radius (`xs`–`xl`)**, and **Menu type** — automatically persisted to `localStorage` (legacy `'mini'` automatically migrates to `'slim'`).
- **Clean Mantine v10 Peer Architecture (`^10.0.0-alpha.1`)**: `@nack/theme-benthic` focuses on Layout Shell, Providers, presets, and CSS tokens while declaring `@mantine/{core,notifications,modals,spotlight}` as peer dependencies (`^10.0.0-alpha.1`). Consumer apps import Mantine components directly from `@mantine/*` and add optional packages like `@mantine/hooks`, `@mantine/charts`, or `@mantine/data-grid` only when needed.
- **Split CSS Exports**:
  - `@nack/theme-benthic/styles.css` — standard layered CSS for React projects (with or without Tailwind).
  - `@nack/theme-benthic/tailwind.css` — opt-in Tailwind CSS v4 `@theme inline` + `@custom-variant dark` bridge.
- **Docker-Ready Showcase**: Multi-stage `Dockerfile` for Next.js 16 standalone production deployment.

## Monorepo Structure

```text
./                             # theme-benthic-monorepo
├── apps/
│   └── showcase/              # @nack/showcase — Next.js 16 + Mantine v10 + Tailwind v4 showcase
│       ├── app/
│       │   ├── (main)/        # Main layout pages (dashboard, uikit, blocks, pages, docs)
│       │   ├── (full-page)/   # Full-page layouts (landing, auth, not-found)
│       │   └── api/upload/    # App Router upload endpoint
│       ├── next.config.ts
│       ├── postcss.config.mjs
│       └── package.json
├── packages/
│   └── theme/                 # @nack/theme-benthic — Packable theme library
│       ├── src/
│       │   ├── adapters/next/ # Next.js App Router integration
│       │   ├── routing/       # Shared routing context and browser fallback
│       │   ├── layout/        # AppShell layout, contexts, AppConfig, AppSpotlight
│       │   ├── theme/         # 6 OKLCH presets & createBenthicTheme
│       │   ├── styles/        # theme.css (dist/styles.css) & tailwind.css (dist/tailwind.css)
│       │   ├── lib/           # cn utility
│       │   ├── types/         # TypeScript definitions
│       │   ├── __tests__/     # Vitest unit tests
│       │   ├── index.ts       # React entrypoint (Layout, Provider, Presets)
│       │   ├── next.ts        # Next.js App Router provider
│       │   └── server.ts      # RSC-safe entrypoint (BenthicColorSchemeScript, mantineHtmlProps)
│       ├── README.md
│       ├── tsup.config.ts
│       ├── vitest.config.ts
│       └── package.json
├── Dockerfile
├── package.json
└── pnpm-workspace.yaml
```

## Prerequisites

- **Node.js** `>= 20.0.0` (Docker image uses `node:24-alpine`)
- **pnpm** `>= 10.0.0` (workspace uses `pnpm@11.10.0`)

## Getting Started

1. **Install dependencies**:

   ```bash
   pnpm install
   ```

2. **Start development server** (builds `@nack/theme-benthic` and starts `@nack/showcase`):

   ```bash
   pnpm dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Script                | Description                                                                   |
| --------------------- | ----------------------------------------------------------------------------- |
| `pnpm dev`            | Build `@nack/theme-benthic` and start `@nack/showcase` in dev mode       |
| `pnpm dev:theme`      | Watch and rebuild `@nack/theme-benthic` with `tsup --watch`              |
| `pnpm dev:showcase`   | Start `@nack/showcase` Next.js development server                             |
| `pnpm build`          | Build both `@nack/theme-benthic` and `@nack/showcase`                    |
| `pnpm build:theme`    | Build `@nack/theme-benthic` (`dist/` ESM, CJS, `.d.ts`, CSS exports)     |
| `pnpm build:showcase` | Build `@nack/showcase` for production                                         |
| `pnpm test`           | Run Vitest unit tests in `@nack/theme-benthic`                           |
| `pnpm pack:theme`     | Build and pack `@nack/theme-benthic` into a `.tgz` tarball               |
| `pnpm start`          | Start the production `@nack/showcase` server                                  |
| `pnpm lint`           | Run lint / typecheck across all workspace packages                            |
| `pnpm format`         | Format source files in `apps/` and `packages/` with Prettier                  |

## Using `@nack/theme-benthic`

See **[packages/theme/README.md](./packages/theme/README.md)** for migration instructions, React + Vite, Next.js App Router setup, Tailwind v4 hybrid integration, Layout Shell props, Spotlight, Modals, Notifications, Charts, and theming APIs.

สร้างไฟล์สำหรับติดตั้งในแอปอื่นด้วย `pnpm pack:theme` จาก root ของ workspace แล้วนำไฟล์ `nack-theme-benthic-1.0.0.tgz` ที่ได้ไปติดตั้งในแอปปลายทาง ชื่อ `theme-benthic-monorepo` ใช้กับ workspace ภายในเท่านั้น

## Docker Deployment

```bash
docker build -t theme-benthic .
docker run -p 3000:3000 theme-benthic
```

## ตารางเทคโนโลยีและหลักฐานเวอร์ชัน (Verified Manifest Evidence)

| เทคโนโลยี | เวอร์ชัน / ช่วงที่ประกาศ | หลักฐาน |
|---|---|---|
| Target stack | `react-nextjs` (App Router + TypeScript) | `apps/showcase/package.json`, `apps/showcase/tsconfig.json`, `apps/showcase/app/layout.tsx` |
| Node.js / Package Manager | `node >=20.0.0`, `pnpm@11.10.0` (`pnpm-workspace.yaml`: `apps/*`, `packages/*`) | `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `Dockerfile` (`node:24-alpine`) |
| Next.js | Showcase ใช้ `^16.5.1` ส่วนธีมกำหนด optional peer `>=15.0.0` สำหรับ `/next` (`effective_version: NOT_VERIFIED` จาก lockfile) | `apps/showcase/package.json`, `apps/showcase/next.config.ts` |
| React / React DOM | `^19.3.1` (`peerDependencies`: `^19.2.0`; `effective_version: NOT_VERIFIED`) | `apps/showcase/package.json`, `packages/theme/package.json` |
| TypeScript | `^5.8.3` (`"strict": true`; `effective_version: NOT_VERIFIED`) | `package.json`, `apps/showcase/tsconfig.json`, `packages/theme/tsconfig.json` |
| UI Component Library | `@nack/theme-benthic` (`workspace:*`) บน Mantine v10 Alpha (`peerDependencies`: `@mantine/{core,notifications,modals,spotlight}` `^10.0.0-alpha.1`; Showcase ลงครบทั้ง `core`, `hooks`, `notifications`, `modals`, `spotlight`, `charts`, `data-grid` ที่ `10.0.0-alpha.1` + `recharts ^3.11.3` + `@tanstack/{react-table,match-sorter-utils,react-virtual}`); ยังไม่มี Storybook | `packages/theme/package.json`, `apps/showcase/package.json` |
| Styling / CSS | Mantine v10 layered CSS (`styles.layer.css` + OKLCH) ร่วมกับ Tailwind CSS `^4.1.0` (`@tailwindcss/postcss ^4.1.0`, `postcss-preset-mantine ^1.18.0`, `postcss-simple-vars ^7.0.1`) | `apps/showcase/postcss.config.mjs`, `apps/showcase/app/globals.css`, `packages/theme/src/styles/theme.css`, `packages/theme/src/styles/tailwind.css` |
| Testing & Lint | Vitest `^3.1.0` + `@testing-library/react ^16.3.0` (`packages/theme`), ESLint `^9.25.0` + `eslint-config-next ^16.5.1` (`apps/showcase`), Prettier `^3.5.3` | `package.json`, `packages/theme/vitest.config.ts`, `apps/showcase/eslint.config.mjs` |

## การทดสอบ (Testing)

- **Unit Tests (`packages/theme`)**: รัน `pnpm test` หรือ `pnpm test:theme` (`vitest run` ตรวจ `createBenthicTheme`, `BenthicProvider`, `Layout` / `AppConfig` / Mini Rail และ routing ทั้งแบบเบราว์เซอร์และตัวเชื่อม Next.js)
- **Lint & Typecheck**: รัน `pnpm lint` (`tsc --noEmit` ใน `packages/theme` และ `eslint .` ใน `apps/showcase`) และ `pnpm format` (Prettier)
- **E2E / Visual Testing**: `TODO` (ยังไม่มี Playwright/Cypress test suite ใน repo; การตรวจหน้าจอจริงให้ใช้ Browser MCP และแยกออกจากการตรวจรับโดยคน `HUMAN_ACCEPTED`)

## เอกสารเพิ่มเติมและการใช้ AI ในการพัฒนา

- **บริบทโครงการ**: [ai-contexts/project-context.md](ai-contexts/project-context.md)
- **บริบท UI และ Layout**: [ai-contexts/project-ui-context.md](ai-contexts/project-ui-context.md)
- **กติกา UI**: [ai-contexts/project-ui-rules.md](ai-contexts/project-ui-rules.md)
- **แผนงานโครงการ**: [ai-contexts/project-plan.md](ai-contexts/project-plan.md)
- **ขอบเขตการใช้ AI**: `TODO` (รอยืนยันขอบเขตงานพัฒนาโค้ดของทีม; การแก้ `package.json`, lockfile, `next.config.ts`, `tsup.config.ts` และ log รายสัปดาห์ต้องขออนุมัติแยก)

## สำหรับ AI Assistant

อ่าน [AGENTS.md](AGENTS.md) ก่อน แล้วอ่าน [ai-contexts/project-context.md](ai-contexts/project-context.md) และเอกสารเฉพาะงานตามลิงก์ที่เกี่ยวข้อง (สำหรับ Claude Code ดู [CLAUDE.md](CLAUDE.md) และ Gemini CLI ดู [GEMINI.md](GEMINI.md))
