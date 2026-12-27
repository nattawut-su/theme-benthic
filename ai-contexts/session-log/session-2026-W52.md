# Session Log — 2026-W52

## 2026-12-26 — สร้าง monorepo `theme-next-benthic` (Mantine v10 Alpha + Tailwind CSS v4), รัน Docker และจัดเตรียม Context (`project-bootstrap` โหมด `Initialize`)

### ขอบเขตและเป้าหมาย
- สร้าง monorepo ใหม่ `theme-next-benthic` (`@nack/theme-next-benthic` + `@nack/showcase`) โดยใช้ **Mantine v10 Alpha (`10.0.0-alpha.1`)** แทน shadcn/ui + Radix UI
- ทดสอบ build, Vitest unit tests, lint, pack tarball และรัน Docker standalone container พอร์ต `3000`
- จัดเตรียมเอกสาร context สำหรับ AI Agent ด้วย skill `project-bootstrap` โหมด `Initialize` โดยล็อก `target_stack: react-nextjs`

### การตัดสินใจที่ได้รับอนุมัติจากผู้ใช้
- **Styling & CSS Exports**: ใช้ Mantine Style Props + standard CSS ภายใน `packages/theme` (ผู้บริโภคไม่ต้องใส่ Tailwind `@source`) และแยกส่งออก 2 ไฟล์คือ `styles.css` (มาตรฐาน + `@layer theme, base, mantine, components, utilities;` + `@mantine/*/styles.layer.css`) และ `tailwind.css` (`@custom-variant dark` + `@theme inline`) เพื่อรองรับทั้งโปรเจกต์ที่ใช้และไม่ใช้ Tailwind CSS v4
- **Dependencies & API**: รวม `@mantine/{core,hooks,notifications,modals,spotlight,charts}` (`10.0.0-alpha.1`) + `recharts ^3.11.3` เป็น dependencies ใน `packages/theme` (externalized ใน `tsup`) พร้อม subpaths `.`, `./server` (RSC-safe ไม่มี `"use client"`), `./charts`, `./hooks` และใช้ Mantine v10 API โดยตรง
- **Layout Shell & Theme**: ใช้ Mantine v10 `AppShell` รองรับ 3 โหมด (`static`, `overlay`, `mini` rail พร้อม `Tooltip` และ `Menu` flyout), Topbar รองรับทั้ง slot props (`topbarActions`, `userMenu`) + ปุ่ม default + สลับ `Brand` / `Surface` ใน `AppConfig`, 6 OKLCH presets (`benthic` custom 10-shade + Mantine v10 `teal`, `indigo`, `green`, `orange`, `pink`), และ persist `LayoutConfig` ใน `localStorage`
- **Showcase & Testing**: แปลงแอปตัวอย่างครบทุกหน้าเทียบเท่า `theme-next-pelagic` เป็น Mantine v10 พร้อมอัปเกรด `/api/upload` เป็น App Router Route Handler และเพิ่มชุดทดสอบ Vitest ใน `packages/theme`
- **Context & Session Log**: อนุมัติจัดเตรียมเอกสาร context (`project-bootstrap` โหมด `Initialize`) และอนุมัติบันทึก Session Log (`session-2026-W52.md`) แยกจาก Progress Log

### ไฟล์ที่สร้างและแก้ไข
- **Monorepo Root**: `package.json`, `pnpm-workspace.yaml`, `Dockerfile`, `.dockerignore`, `.gitignore`, `.editorconfig`, `.prettierrc.json`, `.prettierignore`, `README.md`
- **Theme Package (`packages/theme`)**: `package.json`, `tsup.config.ts`, `tsconfig.json`, `vitest.config.ts`, `README.md`, `src/{index,server,charts,hooks}.ts`, `src/theme/presets.ts`, `src/styles/{theme.css,tailwind.css}`, `src/layout/*`, `src/types/layout.ts`, `src/lib/utils.ts`, `src/__tests__/{setup.ts,presets.test.ts,provider.test.tsx,layout.test.tsx}`
- **Showcase App (`apps/showcase`)**: `package.json`, `next.config.ts`, `postcss.config.mjs`, `tsconfig.json`, `eslint.config.mjs`, `app/layout.tsx`, `app/globals.css`, `app/api/upload/route.ts`, `app/(main)/*` (Dashboard, UIKit 16 หน้า + sub-routes, Blocks, Icons, CRUD, Timeline, Empty, Docs), `app/(full-page)/*` (Landing, Auth 3 หน้า, Not Found), `demo/`, `types/`, `public/{demo,layout}`
- **AI Contexts (`project-bootstrap`)**: `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `ai-contexts/project-context.md`, `ai-contexts/project-ui-context.md`, `ai-contexts/project-ui-rules.md`, `ai-contexts/project-plan.md`, `ai-contexts/documents/INDEX.md`, `ai-contexts/knowledge/README.md`, `ai-contexts/session-log/README.md`, `ai-contexts/progress-log/README.md`, `ai-contexts/session-log/session-2026-W52.md`

### ผลการตรวจสอบจริง
- **Dependency Install (`pnpm install`)**: ผ่าน (565 packages, 0 peer warnings)
- **Unit Tests (`pnpm test`)**: ผ่าน **3/3 files, 9/9 tests** (Vitest + jsdom; เพิ่ม `localStorage` polyfill สำหรับ Node 24 ใน `setup.ts`)
- **Lint & Typecheck (`pnpm lint`)**: ผ่าน (`tsc --noEmit` ใน `packages/theme` และ `eslint .` ใน `apps/showcase` 0 errors)
- **Full Build (`pnpm build`)**: ผ่าน (`@nack/theme-next-benthic` dual ESM/CJS/DTS + `dist/server.js` ไม่มี `"use client"` + `@nack/showcase` 35/35 routes; ปรับ API ตาม Mantine v10 alpha: `Grid gap`, `Collapse expanded`, `Tree store`)
- **Tarball Pack (`pnpm pack:theme`)**: ผ่าน (`nack-theme-next-benthic-1.0.0.tgz` สร้างครบและลบไฟล์ชั่วคราวแล้ว)
- **Docker Build & Runtime**: ปรับ `.dockerignore` (`**/node_modules`, `**/.next`, `**/dist`) และ `Dockerfile` (`FROM deps AS builder`), build และรัน container `theme-next-benthic` พอร์ต `3000` ตอบกลับ **`HTTP 200 OK`** (`105,291 bytes`)
- **Bootstrap Validators (`runtime_tools.py`, `validate_output.py --stack react-nextjs`)**: **PASS** (0 diagnostics, 0 placeholders, 0 broken local links, 0 cross-stack contamination)
- **Browser MCP Visual Check & Human Acceptance (`HUMAN_ACCEPTED`)**: `NOT_VERIFIED` (ยังไม่ได้รัน Browser MCP ตรวจภาพหน้าจอจริงและการตรวจรับโดยคน)

### ประเด็นที่ค้างไว้ (TODO / ขั้นตอนถัดไป)
- เติมกลุ่มผู้ใช้งานหลัก, แหล่ง Design, ขอบเขตงาน AI และผู้รับผิดชอบ (Owner) ใน `ai-contexts/project-context.md`
- ตรวจหน้าจอจริงใน browser (`http://localhost:3000`) ทั้ง 6 OKLCH presets, Topbar `Brand`/`Surface`, Sidebar 3 โหมด (`Mini Rail` flyout), `Ctrl+K` Spotlight และ `@mantine/charts`
- อัปเดตสถานะ `HUMAN_ACCEPTED` ใน `ai-contexts/project-plan.md` หลังตรวจรับ และติดตาม changelog ของ Mantine v10 เมื่ออัปเกรดจาก `10.0.0-alpha.1`

---

## 2026-12-27 — เพิ่ม Reusable `DataGrid` ใน `@nack/theme-benthic` (TanStack Table v9), สร้าง `/uikit/data-grid`, ปรับ `/uikit/table` และย้าย `/pages/crud`

### ขอบเขตและเป้าหมาย
- เพิ่มคอมโพเนนต์ `DataGrid` แบบใช้ซ้ำได้ใน `@nack/theme-benthic` บน **TanStack Table v9 (`@tanstack/react-table ^9.3.8`)** ร่วมกับ **Mantine v10 `Table`** และ Benthic CSS tokens (ไม่ใช้ Tailwind ใน `packages/theme`)
- แยกบทบาทหน้า Showcase ระหว่าง `/uikit/table` (Mantine `Table` พื้นฐาน) และ `/uikit/data-grid` (Enterprise Data Grid 3 scenarios) พร้อมย้าย `/pages/crud` มาใช้ `DataGrid`
- เพิ่มชุดทดสอบ Vitest สำหรับ `DataGrid` และอัปเดตเอกสารประกอบ

### การตัดสินใจที่ได้รับอนุมัติจากผู้ใช้
- **กลยุทธ์ Showcase**: แยก 2 หน้า (`/uikit/data-grid` + ปรับ `/uikit/table` เป็น Basic Mantine `Table`) และย้าย `/pages/crud` มาใช้ `DataGrid` ด้วย
- **Package & Export**: สร้างใน `packages/theme` และส่งออกจาก main entry `@nack/theme-benthic` (`DataGrid`, `createDataGridColumnHelper`, `dataGridFeatures`, types และ TanStack state types) โดยอนุมัติเพิ่ม `@tanstack/react-table` ใน `packages/theme/package.json` และ externalize ใน `packages/theme/tsup.config.ts`
- **Columns & Data Mode**: ใช้ TanStack Table v9 `ColumnDef` ผ่าน `DataGridColumnDef` + `metaHelper<DataGridColumnMeta>()` รองรับทั้ง Client-side และ Server-side/Controlled (`manualPagination`, `manualSorting`, `manualFiltering`, `rowCount`, `isLoading`, `error` + `onRetry`)
- **ชุดฟีเจอร์ v1**: Global search (debounce), ปุ่ม `Filters` เปิด/ปิดแถว Per-column Filter (`text` / `select` exact match) + ปุ่ม `Reset`, Single & Multi-column sorting (Shift+click), Pagination + Page size selector, Column visibility, Density toggle (`compact` / `normal` / `comfortable`), `stickyHeader` + `maxHeight`, Row selection (`none` / `single` / `multi`) + `selectOnRowClick` (ข้ามคลิกบนปุ่ม/ลิงก์/อินพุตในแถวอัตโนมัติ) + `getRowId` คง selection ข้ามหน้า, `toolbarActions` / `bulkActions` / `rowActions` slots และ `labels` override สำหรับ i18n
- **เอกสาร & บันทึก**: อัปเดต `packages/theme/README.md`, หน้า `/documentation`, บันทึก Session Log นี้ และอัปเดตสถานะใน `ai-contexts/project-plan.md` (ไม่อัปเดต `progress-log/`)

### ไฟล์ที่สร้างและแก้ไข
- **Theme Package (`packages/theme`)**: `package.json`, `tsup.config.ts`, `README.md`, `src/index.ts`, `src/styles/theme.css`, `src/components/data-grid/{types.ts,DataGrid.tsx,index.ts}`, `src/__tests__/data-grid.test.tsx`
- **Showcase App (`apps/showcase`)**: `app/(main)/showcase-menu.tsx`, `app/(main)/uikit/data-grid/page.tsx`, `app/(main)/uikit/table/page.tsx`, `app/(main)/pages/crud/page.tsx`, `app/(main)/documentation/page.tsx`
- **Monorepo Lockfile & Context**: `pnpm-lock.yaml`, `ai-contexts/project-plan.md`, `ai-contexts/session-log/README.md`, `ai-contexts/session-log/session-2026-W52.md`

### ผลการตรวจสอบจริง
- **Dependency Install (`pnpm --filter @nack/theme-benthic add @tanstack/react-table`)**: ผ่าน (ติดตั้ง `@tanstack/react-table@^9.3.8`)
- **Unit Tests (`pnpm test`)**: ผ่าน **5/5 files, 21/21 tests** (รวม 8 เคสใหม่ใน `src/__tests__/data-grid.test.tsx`)
- **Lint & Typecheck (`pnpm lint`)**: ผ่าน (`tsc --noEmit` ใน `packages/theme` และ `eslint .` ใน `apps/showcase` 0 errors, 0 warnings; แก้ `react-hooks/set-state-in-effect` ใน `uikit/data-grid/page.tsx` ด้วย derived loading key)
- **Full Build (`pnpm build`)**: ผ่าน (`@nack/theme-benthic` dual ESM/CJS/DTS + CSS และ `@nack/showcase` สร้างครบ **36/36 routes** รวม `/uikit/data-grid`)
- **Browser MCP Visual Check & Human Acceptance (`HUMAN_ACCEPTED`)**: `NOT_VERIFIED`

### ประเด็นที่ค้างไว้ (TODO / ขั้นตอนถัดไป)
- ตรวจหน้าจอจริงในเบราว์เซอร์สำหรับ `/uikit/data-grid` (ทั้ง 3 แท็บ: Enterprise Client-Side, Select on Row Click, Server-Side & Async + Thai i18n), `/uikit/table` และ `/pages/crud` ใน Light/Dark mode และทุก preset
- บันทึกผลตรวจ Browser MCP และ `HUMAN_ACCEPTED` ใน `ai-contexts/project-plan.md` เมื่อตรวจรับแล้ว

---

## 2026-12-27 — แยก Mantine v10 เป็น `peerDependencies` (`^10.0.0-alpha.1`), ลบ Mantine re-exports และปรับ `apps/showcase` + เอกสาร AI Guide

### ขอบเขตและเป้าหมาย
- แยกบทบาท `@nack/theme-benthic` ให้รับผิดชอบเฉพาะ Theme, Layout Shell, `BenthicProvider`, `DataGrid`, Routing และ CSS Tokens โดยให้โปรเจกต์ปลายทาง (และ AI coding agent) ติดตั้งและ import Mantine จาก `@mantine/*` โดยตรงตามมาตรฐาน ecosystem
- กำหนดเวอร์ชันขั้นต่ำของ Mantine v10 (`^10.0.0-alpha.1`) ใน `peerDependencies` และตัดแพ็กเกจ optional (`@mantine/hooks`, `@mantine/charts`, `recharts`) ออกจากแพ็กเกจธีม
- ปรับ `apps/showcase`, `packages/theme/README.md`, `README.md`, `ai-contexts/*` และ `pnpm-lock.yaml` ให้สอดคล้องทั้งหมด

### การตัดสินใจที่ได้รับอนุมัติจากผู้ใช้
- **Versioning & Breaking Change**: ทำ Clean cut ทันทีและคงเวอร์ชัน `1.0.0`
- **Dependencies (`packages/theme/package.json`)**:
  - ย้าย `@mantine/core`, `@mantine/modals`, `@mantine/notifications`, `@mantine/spotlight` ไปเป็น required `peerDependencies` (`^10.0.0-alpha.1`) และเพิ่มไว้ใน `devDependencies` (`10.0.0-alpha.1`) สำหรับ build/test ใน workspace
  - ถอด `@mantine/hooks`, `@mantine/charts`, `recharts` ออกจากแพ็กเกจธีม (ให้แอปปลายทางลงเองเมื่อใช้งาน)
  - คง `@tanstack/react-table`, `lucide-react`, `clsx`, `tailwind-merge` ใน `dependencies` ของธีม (และคง re-export helper/types ของ TanStack Table สำหรับ `DataGrid`)
- **Entrypoints & `tsup.config.ts`**:
  - ลบ Mantine re-exports ออกจาก `packages/theme/src/index.ts`
  - ลบ `packages/theme/src/charts.ts` และ `packages/theme/src/hooks.ts` พร้อมลบ `./charts` และ `./hooks` ออกจาก `exports` และ `tsup.config.ts`
  - ใน `packages/theme/src/server.ts` คง `BenthicColorSchemeScript`, `BENTHIC_COLOR_SCHEME_KEY`, `mantineHtmlProps`, `type ColorSchemeScriptProps` และลบ re-export `ColorSchemeScript` ออก
- **CSS Architecture**:
  - ลบ `@import '@mantine/charts/styles.layer.css';` ออกจาก `packages/theme/src/styles/theme.css` (คง `core`, `notifications`, `spotlight` + Benthic tokens)
  - เพิ่ม `@import '@mantine/charts/styles.layer.css';` ใน `apps/showcase/app/globals.css` หลัง `@nack/theme-benthic/styles.css` และก่อน `@nack/theme-benthic/tailwind.css`
- **เอกสาร & Session Log**: เพิ่มหัวข้อ **AI Coding Guide / Consumer Rules** ใน `packages/theme/README.md`, อัปเดต `README.md` และ `ai-contexts/*`, และได้รับอนุมัติบันทึก Session Log (`session-2026-W52.md`) พร้อม commit หลังผู้ใช้เปิดตรวจสอบในเบราว์เซอร์แล้วใช้งานได้ปกติ

### ไฟล์ที่สร้าง แก้ไข และลบ
- **Theme Package (`packages/theme`)**: แก้ไข `package.json`, `tsup.config.ts`, `README.md`, `src/index.ts`, `src/server.ts`, `src/styles/theme.css`; ลบ `src/charts.ts`, `src/hooks.ts`
- **Showcase App (`apps/showcase`)**: แก้ไข `app/globals.css`, `app/(main)/documentation/page.tsx` และย้าย imports ใน 32 ไฟล์ภายใต้ `app/(main)/*` และ `app/(full-page)/*` ไป import จาก `@mantine/{core,hooks,charts,notifications,modals,spotlight}` โดยตรง
- **Monorepo Docs, Lockfile & Context**: `README.md`, `pnpm-lock.yaml`, `ai-contexts/project-context.md`, `ai-contexts/project-ui-context.md`, `ai-contexts/project-ui-rules.md`, `ai-contexts/session-log/README.md`, `ai-contexts/session-log/session-2026-W52.md`

### ผลการตรวจสอบจริง
- **Dependency Sync (`pnpm install`)**: ผ่าน (0 unmet peer dependency warnings)
- **Full Build (`pnpm build`)**: ผ่าน (`@nack/theme-benthic` สร้างเฉพาะ `index`, `next`, `server`, `styles.css`, `tailwind.css`; `@nack/showcase` Next.js 16.5.3 build ครบ **36/36 routes**)
- **Unit Tests (`pnpm test`)**: ผ่าน **5/5 files, 21/21 tests**
- **Lint & Typecheck (`pnpm lint`)**: ผ่าน (`tsc --noEmit` ใน `packages/theme` และ `eslint .` ใน `apps/showcase` 0 errors, 0 warnings)
- **Cleanliness Check**: ไม่เหลือ import `@nack/theme-benthic/(charts|hooks)` ใน `apps/showcase/` และ `packages/theme/src/`, ไม่มี `charts.*`/`hooks.*` ใน `dist/`, และ `dist/styles.css` ไม่มี `@mantine/charts/styles.layer.css`
- **User Runtime Check**: ผู้ใช้เปิดดูหน้าจอจริงและยืนยันว่าใช้งานได้ปกติ

### ประเด็นที่ค้างไว้ (TODO / ขั้นตอนถัดไป)
- หากนำไปใช้ในโปรเจกต์ปลายทาง รัน `pnpm pack:theme` เพื่อสร้าง `.tgz` และติดตั้งร่วมกับ peer dependencies (`@mantine/{core,notifications,modals,spotlight}@^10.0.0-alpha.1`)
- เมื่อ Mantine v10 ออก stable (`10.0.0`) พิจารณาปรับขั้นต่ำใน `peerDependencies` จาก `^10.0.0-alpha.1` เป็น `^10.0.0`


---

## 2026-12-27 — ตั้งค่า Sonar แบบ Local ผ่าน ESLint (`eslint-plugin-sonarjs` + type-aware `projectService`) และแก้จุด Sonar ทั้ง monorepo

### ขอบเขตและเป้าหมาย
- เปิดใช้ชุดกฎ SonarJS แบบ local ผ่าน ESLint 9 (`eslint-plugin-sonarjs ^4.2.3`) ทั้งใน `packages/theme` (`@nack/theme-benthic`) และ `apps/showcase` (`@nack/showcase`) โดยไม่ต้องตั้ง SonarQube Server
- เปิด type-aware linting (`parserOptions.projectService: true`) เพื่อให้ `pnpm lint` ตรวจจับกฎ TypeScript ของ Sonar (เช่น `typescript:S6759` / `sonarjs/prefer-read-only-props`) ตรงกับ SonarQube for IDE extension
- Refactor และแก้จุดที่ ESLint + SonarJS ตรวจพบทั้งหมดให้ `pnpm lint`, `pnpm test` และ `pnpm build` ผ่านทั้งหมดโดยรักษาพฤติกรรมเดิม

### การตัดสินใจที่ได้รับอนุมัติจากผู้ใช้
- **ขอบเขตและระดับความเข้มงวด**: อนุมัติติดตั้ง `eslint-plugin-sonarjs` ในทั้งสอง workspace (`packages/theme` + `apps/showcase`) พร้อมติดตั้ง `eslint`, `typescript-eslint` และ `eslint-plugin-react-hooks` ใน `packages/theme` โดยใช้ค่าเริ่มต้น `sonarjs.configs.recommended` และอัปเดต `"lint"` ของ `packages/theme` เป็น `tsc --noEmit && eslint .`
- **Type-aware Sonar Rules**: เปิด `parserOptions.projectService: true` ใน `eslint.config.mjs` ทั้งสอง workspace (จำกัดเฉพาะ `src/**/*.{ts,tsx}` ใน `packages/theme` และ `**/*.{ts,tsx}` ใน `apps/showcase`) เพื่อจับ `sonarjs/prefer-read-only-props` (`typescript:S6759`) และกฎ type-aware อื่นๆ
- **การแก้โค้ดและบันทึก**: อนุมัติ refactor จุด SonarJS ทั้งหมดใน `packages/theme` และ `apps/showcase`, บันทึก Session Log (`session-2026-W52.md`) และ commit การเปลี่ยนแปลง

### ไฟล์ที่สร้างและแก้ไข
- **ESLint & Dependencies**: `apps/showcase/package.json`, `apps/showcase/eslint.config.mjs`, `packages/theme/package.json`, `packages/theme/eslint.config.mjs` (สร้างใหม่), `pnpm-lock.yaml`
- **Theme Package (`packages/theme`)**:
  - `src/components/data-grid/DataGrid.tsx` (แยก internal hooks/sub-components ลด Cognitive Complexity และลบ nested ternary, ใส่ `Readonly<...>` ให้ props, แก้ `different-types-comparison` และ `function-return-type`)
  - `src/routing/RoutingContext.tsx`, `src/adapters/next/NextBenthicProvider.tsx`, `src/__tests__/routing.test.tsx` (ใส่ `Readonly<...>` ให้ props)
  - ลบ unused `import React` ใน `src/layout/{AppConfig,AppFooter,AppMenu,AppMenuitem,AppSidebar,AppSpotlight,AppTopbar,layout}.tsx`, `src/layout/context/menucontext.tsx` และ `src/__tests__/{layout,provider}.test.tsx`
- **Showcase App (`apps/showcase`)**:
  - `app/(main)/pages/crud/page.tsx`, `app/(main)/uikit/list/page.tsx`, `app/(main)/uikit/table/page.tsx`, `app/(main)/uikit/tree/page.tsx`, `app/(main)/uikit/data-grid/page.tsx` (ลบ nested ternary, ลด Cognitive Complexity และใส่ `Readonly<...>`)
  - `app/layout.tsx`, `app/(full-page)/layout.tsx`, `app/(main)/layout.tsx`, `app/(main)/uikit/floatlabel/page.tsx` (ใส่ `Readonly<...>` ให้ props)
  - `app/(full-page)/auth/login/page.tsx` (เปลี่ยน `React.FormEvent` เป็น `React.SyntheticEvent<HTMLFormElement>`)
  - `types/demo.d.ts` (ลบ `| undefined` ที่ซ้ำกับ `?`)
- **Context**: `ai-contexts/session-log/README.md`, `ai-contexts/session-log/session-2026-W52.md`

### ผลการตรวจสอบจริง
- **Lint & Typecheck (`pnpm lint`)**: ผ่าน (0 errors, 0 warnings ทั้ง `@nack/theme-benthic` `tsc --noEmit && eslint .` และ `@nack/showcase` `eslint .` ด้วย `projectService: true`)
- **Unit Tests (`pnpm test`)**: ผ่าน **5/5 files, 21/21 tests** (รวม 8 เคสของ `DataGrid`)
- **Full Build (`pnpm build`)**: ผ่าน (`@nack/theme-benthic` dual ESM/CJS/DTS + CSS และ `@nack/showcase` Next.js 16.5.3 Turbopack build ครบ **36/36 routes**)
- **Browser MCP Visual Check & Human Acceptance (`HUMAN_ACCEPTED`)**: `NOT_VERIFIED`

### ประเด็นที่ค้างไว้ (TODO / ขั้นตอนถัดไป)
- หากอนาคตต้องการเชื่อมต่อ SonarQube Server หรือ SonarQube Cloud สามารถเพิ่ม SonarQube MCP Server ใน `~/.gemini/config/mcp_config.json` หรือเพิ่ม `sonar-project.properties` สำหรับ `sonar-scanner` ได้
- ตรวจหน้าจอจริงในเบราว์เซอร์สำหรับหน้าที่ refactor (`DataGrid`, `/pages/crud`, `/uikit/{data-grid,list,table,tree,floatlabel}`, `/auth/login`) หากต้องการยืนยันด้านภาพเพิ่มเติม


---

## 2026-12-27 — ย้ายไปใช้ `@mantine/data-grid` โดยตรงใน `apps/showcase`, เพิ่มกฎ Sonar ESLint และทดสอบ Docker

### ขอบเขตและเป้าหมาย
- ถอด custom `DataGrid` และ `@tanstack/react-table` ออกจาก `@nack/theme-benthic` เพื่อลดภาระการดูแลโค้ดและสอดคล้องกับโครงสร้าง peer dependencies (เหมือน `@mantine/charts`)
- ติดตั้ง official `@mantine/data-grid` (`10.0.0-alpha.1`) พร้อม TanStack peers ใน `apps/showcase` และย้าย `/uikit/data-grid`, `/pages/crud`, `/uikit/table`, `/documentation`, `globals.css`, `next.config.ts` และเอกสาร/บริบทโครงการทั้งหมด
- แก้จุด Sonar (`typescript:S6478`, `typescript:S6551`, `typescript:S9383`) และเพิ่มกฎ ESLint ที่ตรงกันใน `eslint.config.mjs` ของทั้งสอง workspace
- Build และรัน Docker container `theme-benthic` พอร์ต `3000` เพื่อให้ผู้ใช้ทดสอบหน้าจอจริง

### การตัดสินใจที่ได้รับอนุมัติจากผู้ใช้
- **สถาปัตยกรรม DataGrid**: เลือกใช้ `@mantine/data-grid` โดยตรงในแอปปลายทาง (optional package แบบเดียวกับ `@mantine/charts`) และถอด custom `DataGrid` + `@tanstack/react-table` ออกจาก `packages/theme` พร้อมอนุมัติแก้ไข `package.json`, `tsup.config.ts`, `next.config.ts` และ `pnpm-lock.yaml`
- **ESLint Rules เพิ่มเติม**: อนุมัติเปิด `@typescript-eslint/no-base-to-string` (`S6551`), `@typescript-eslint/no-floating-promises` (`S9383`) ในทั้งสอง workspace และ `react/no-unstable-nested-components` (`S6478`, `allowAsProps: false`) ใน `apps/showcase`
- **บันทึกและ Commit**: อนุมัติบันทึก Session Log (`session-2026-W52.md`) และ commit หลังผู้ใช้ทดสอบบน Docker (`http://localhost:3000`) และยืนยันว่าใช้งานได้ปกติ

### ไฟล์ที่สร้าง แก้ไข และลบ
- **Theme Package (`packages/theme`)**:
  - ลบ `src/components/data-grid/{DataGrid.tsx,types.ts,index.ts}` และ `src/__tests__/data-grid.test.tsx`
  - แก้ไข `package.json`, `tsup.config.ts`, `src/index.ts`, `src/styles/theme.css`, `eslint.config.mjs`, `README.md`
- **Showcase App (`apps/showcase`)**:
  - แก้ไข `package.json`, `next.config.ts`, `app/globals.css`, `eslint.config.mjs`
  - ย้าย `app/(main)/uikit/data-grid/page.tsx` และ `app/(main)/pages/crud/page.tsx` มาใช้ `@mantine/data-grid` (`useDataGrid` + `DataGrid` + top-level cell components + `CrudActionsContext`)
  - อัปเดต `app/(main)/uikit/table/page.tsx` และ `app/(main)/documentation/page.tsx`
  - ใส่ `void` กำกับ floating promises ใน `app/(main)/page.tsx`, `app/(main)/uikit/list/page.tsx`, `app/(main)/uikit/media/page.tsx`, `app/(main)/pages/crud/page.tsx` และ `app/(main)/uikit/data-grid/page.tsx`
- **Monorepo Docs, Lockfile & Context**: `README.md`, `pnpm-lock.yaml`, `ai-contexts/project-context.md`, `ai-contexts/project-ui-context.md`, `ai-contexts/project-ui-rules.md`, `ai-contexts/project-plan.md`, `ai-contexts/session-log/README.md`, `ai-contexts/session-log/session-2026-W52.md`

### ผลการตรวจสอบจริง
- **Theme Build (`pnpm build:theme`)**: ผ่าน (ESM/CJS/DTS + CSS, `dist/index.js` 45.33 KB)
- **Unit Tests (`pnpm test`)**: ผ่าน **4/4 files, 13/13 tests** (Vitest)
- **Lint & Typecheck (`pnpm lint`)**: ผ่าน **0 errors, 0 warnings** ทั้ง `@nack/theme-benthic` และ `@nack/showcase` รวมกฎใหม่ทั้ง 3 ข้อ
- **Showcase Build (`pnpm build:showcase`)**: ผ่าน (Next.js 16.5.3 Turbopack + TypeScript, สร้างครบ **36/36 routes**)
- **Docker Build & Runtime**: `docker build -t theme-benthic .` ผ่านและรัน container `theme-benthic` พอร์ต `3000` ตอบกลับ **HTTP 200** บน `/`, `/uikit/data-grid` และ `/pages/crud`
- **User Runtime Check**: ผู้ใช้ทดสอบในเบราว์เซอร์จริงและยืนยันว่าใช้งานได้ปกติ (`Browser MCP` formal audit ยังเป็น `NOT_VERIFIED`)

### ประเด็นที่ค้างไว้ (TODO / ขั้นตอนถัดไป)
- ติดตาม breaking changes ของ `@mantine/data-grid` และ `@mantine/*` เมื่ออัปเกรดจาก `10.0.0-alpha.1` เป็น beta/stable
- หยุด container ทดสอบเมื่อเลิกใช้งานด้วย `docker rm -f theme-benthic`


---

## 2026-12-27 — ปรับ `Sidebar Mode` เป็น `Menu Type` 6 โหมด (`Static`, `Overlay`, `Slim`, `Slim+`, `Horizontal`, `Inline`) ใน `@nack/theme-benthic`

### ขอบเขตและเป้าหมาย
- เปลี่ยนส่วน `Sidebar Mode` ใน `AppConfig` เป็น **`Menu Type`** และขยายจาก 3 โหมดเป็น 6 โหมด (`static`, `overlay`, `slim`, `slim-plus`, `horizontal`, `inline`)
- เพิ่มคอมโพเนนต์ `AppHorizontalMenu` สำหรับโหมด `Horizontal` (แถบเมนูแนวนอนใต้ Topbar) และ `Inline` (แถบเมนูแนวนอนฝังใน Topbar พร้อมเส้นขีดล่าง active)
- ปรับแก้ SonarQube diagnostics (`typescript:S6479`, `typescript:S7755`, `sonarjs/cognitive-complexity`, `sonarjs/no-nested-conditional`) และทดสอบหน้าจอจริงผ่าน `pnpm dev:showcase`

### การตัดสินใจที่ได้รับอนุมัติจากผู้ใช้
- **ชุด Menu Type ทั้ง 6 แบบ**: `Static`, `Overlay`, `Slim` (เปลี่ยนชื่อจาก `Mini Rail`), `Slim+` (แสดง icon บน + ชื่อล่าง พร้อม flyout submenu), `Horizontal` (เมนูแนวนอนใต้ Topbar สูง 44px บน desktop `lg+`), และ `Inline` (เมนูแนวนอนแถวเดียวใน Topbar พร้อม active bottom indicator)
- **Type & Persistence**: เปลี่ยน `MenuMode` เป็น `'static' | 'overlay' | 'slim' | 'slim-plus' | 'horizontal' | 'inline'` และ auto-map ค่า `'mini'` เดิมจาก `localStorage` เป็น `'slim'` ใน `layoutcontext.tsx`
- **การเรนเดอร์ `menuModel` ในโหมดแนวนอน**: แสดงระดับ Root Group เป็นแถบแนวนอน — รายการที่มี `items` เปิด Dropdown (รองรับ `Menu.Sub` ซ้อนหลายระดับ) ส่วนรายการที่มี `to` โดยตรงคลิกนำทางได้ทันที และรองรับ flat root items ในทุกโหมดรวมถึง `AppSpotlight`
- **การตรวจรับและบันทึก**: ผู้ใช้ทดสอบหน้าจอจริงผ่าน `pnpm dev:showcase` (`http://localhost:3001`) และยืนยันผ่าน พร้อมอนุมัติปิด dev server, บันทึก Session Log (`session-2026-W52.md`) และ commit

### ไฟล์ที่สร้างและแก้ไข
- **Theme Package (`packages/theme`)**:
  - สร้างใหม่: `src/layout/AppHorizontalMenu.tsx`, `src/layout/menu-utils.ts`
  - แก้ไข: `src/types/layout.ts`, `src/layout/context/layoutcontext.tsx`, `src/layout/AppConfig.tsx`, `src/layout/layout.tsx`, `src/layout/AppTopbar.tsx`, `src/layout/AppSidebar.tsx`, `src/layout/AppMenu.tsx`, `src/layout/AppMenuitem.tsx`, `src/layout/AppSpotlight.tsx`, `src/index.ts`, `src/styles/theme.css`, `src/__tests__/layout.test.tsx`, `src/__tests__/provider.test.tsx`, `README.md`
- **Monorepo Docs & Context**: `README.md`, `ai-contexts/project-ui-context.md`, `ai-contexts/project-plan.md`, `ai-contexts/session-log/README.md`, `ai-contexts/session-log/session-2026-W52.md`

### ผลการตรวจสอบจริง
- **Unit Tests (`pnpm test`)**: ผ่าน **4/4 files, 17/17 tests** (เพิ่มเคส `Slim`, `Slim+`, `Horizontal`, `Inline` และ migration `'mini'` → `'slim'`)
- **Lint & Typecheck (`pnpm lint`)**: ผ่าน **0 errors, 0 warnings** ทั้ง `@nack/theme-benthic` (`tsc --noEmit && eslint .`) และ `@nack/showcase` (`eslint .`) รวมถึงแก้ `typescript:S6479` (stable keys ผ่าน `toKeyedMenuItems`) และ `typescript:S7755` (`.at(-1)`)
- **Theme & Showcase Build (`pnpm build:theme`, `pnpm build`)**: ผ่านสมบูรณ์ (ESM/CJS/DTS + CSS และ Next.js 36/36 routes)
- **User Runtime Check**: ผู้ใช้ทดสอบผ่าน `pnpm dev:showcase` (`http://localhost:3001`) และยืนยันผ่าน (formal `Browser MCP` audit ยังเป็น `NOT_VERIFIED`)

### ประเด็นที่ค้างไว้ (TODO / ขั้นตอนถัดไป)
- หากต้องการอัปเดตข้อความตัวอย่างในหน้า Showcase (`/landing`, `/uikit/panel`, `/documentation`) จาก "3 sidebar modes" เป็น "6 menu types" สามารถทำเพิ่มในรอบถัดไปได้


---

## 2026-12-27 — เพิ่มช่องทาง Backend Persistence (`configStorage`), โหมด Manual Save ใน `AppConfig` และระบบ Theme Lock (`configLocked`) ใน `@nack/theme-benthic`

### ขอบเขตและเป้าหมาย
- เพิ่มช่องทางอย่างเป็นทางการสำหรับโหลดและบันทึก `LayoutConfig` กับ Backend API (เช่น Java Spring Boot / Quarkus REST API) หรือปิด `localStorage` ทั้งใน React + Vite และ Next.js App Router (`@nack/theme-benthic`, `@nack/theme-benthic/next`, `@nack/theme-benthic/server`)
- เพิ่มโหมดปุ่ม Save แบบ opt-in (`configSaveMode="manual"`) ใน `AppConfig` พร้อม `Discard`, `Reset to Defaults` และจุดแจ้งเตือน `Indicator` บน `AppTopbar`
- เพิ่มระบบ Theme Lock (`configLocked`) ทั้งแบบล็อก 1 ธีมตายตัวและล็อกรายหัวข้อ พร้อมปิดจุดรั่วการตั้งค่าใน `AppSpotlight` (`Ctrl+K` / `/`), `AppTopbar` และ `MantineProvider` (`forceColorScheme`)
- ปรับแก้ SonarQube diagnostics (`typescript:S7776`, `typescript:S6571`, `typescript:S7763`, `sonarjs/cognitive-complexity`, `sonarjs/no-nested-conditional`, `sonarjs/no-duplicated-branches`) และขยายชุดทดสอบ Vitest

### การตัดสินใจที่ได้รับอนุมัติจากผู้ใช้
- **Persistence API & Callbacks**: รองรับทั้ง `configStorage?: BenthicConfigStorage | null` (`load` / `save` / `remove?` แบบ sync หรือ async) + `onConfigChange` / `onConfigReset` / `onStorageError` (ยิงหลังบันทึก/รีเซ็ตสำเร็จเท่านั้น) + `reloadLayoutConfig()`; หากไม่ได้กำหนด `remove` ให้ `resetLayoutConfig()` fallback ไปเรียก `save(initialConfig)`
- **Manual Save Mode (`configSaveMode="manual"`)**: แยก 3 ปุ่มใน `AppConfig` (`Save Changes`, `Discard`, `Reset to Defaults`) พร้อมข้อความ `Unsaved changes` และ error alert; ปุ่ม Topbar/Spotlight ทำงานเป็น draft ร่วมกับจุด `Indicator` บนปุ่มเฟือง Topbar และคง Live Preview เมื่อปิด Drawer
- **Theme Lock (`configLocked`)**: รองรับทั้ง `configLocked={true}` (ล็อกทุกหัวข้อ ไม่แตะ storage, ส่ง `forceColorScheme` ให้ Mantine, ซ่อนปุ่ม/คำสั่งทั้งหมด) และ `configLocked={{ theme: true, ... }}` (ล็อกรายหัวข้อ ซ่อนเฉพาะส่วนที่ล็อก) พร้อมปิดจุดรั่ว `AppSpotlight` เมื่อ `<Layout showConfigButton={false} showColorSchemeToggle={false} />`
- **Risk Mitigations**: ใช้ Serial Coalescing Queue + Sync Fast-Path (กัน out-of-order `PUT` โหมด `auto` โดยรักษา sync behavior ของ `localStorage`), เก็บ `configStorage` ใน `useRef` + auto-load เมื่อ mount หรือ `storageKey` เปลี่ยน, Pessimistic Reset (คง UI เดิมหาก `remove()`/`save()` ล้มเหลว), committed-only `benthic-color-scheme` cache + multi-user `null` reset, stable `colorSchemeManager` ref, และ expose `isConfigLoading`
- **ขอบเขตและบันทึก**: แก้เฉพาะ `packages/theme` (ไม่แตะ `apps/showcase` หรือไฟล์ config/lockfile) และได้รับอนุมัติบันทึก Session Log + commit

### ไฟล์ที่สร้างและแก้ไข
- **Theme Package (`packages/theme`)**:
  - สร้างใหม่: `src/config/storage.ts`
  - แก้ไข: `src/types/layout.ts`, `src/theme/presets.ts`, `src/layout/context/layoutcontext.tsx`, `src/layout/AppConfig.tsx`, `src/layout/AppTopbar.tsx`, `src/layout/AppSpotlight.tsx`, `src/layout/layout.tsx`, `src/index.ts`, `src/server.ts`, `src/__tests__/provider.test.tsx`, `src/__tests__/layout.test.tsx`, `README.md`
- **Context**: `ai-contexts/session-log/README.md`, `ai-contexts/session-log/session-2026-W52.md`

### ผลการตรวจสอบจริง
- **Unit & Integration Tests (`pnpm test`)**: ผ่าน **4/4 files, 31/31 tests** (เพิ่มขึ้นจาก 17 tests ครอบคลุม async `configStorage`, inline storage stability, `storageKey` reload, coalescing queue, multi-user `null` reset, manual save/discard/retry, pessimistic reset failure, `configStorage={null}`, mount race, full/partial `configLocked`, Topbar indicator และ Spotlight filtering)
- **Lint & Typecheck (`pnpm lint`)**: ผ่าน **0 errors, 0 warnings** (`tsc --noEmit && eslint .` ใน `packages/theme` และ `eslint .` ใน `apps/showcase`) รวมการแก้ Sonar rules `typescript:S7776` (`ReadonlySet`), `typescript:S6571` และ `typescript:S7763` (`export ... from`)
- **Build & RSC Check (`pnpm build`, `pnpm build:theme`)**: ผ่านครบทั้ง `@nack/theme-benthic` (`index`, `next`, `server` + styles) และ `@nack/showcase` (36/36 routes); ตรวจ `dist/server.js` และ `dist/server.cjs` แล้วไม่มี `"use client"`
- **Browser MCP Visual Check & Human Acceptance (`HUMAN_ACCEPTED`)**: `NOT_VERIFIED`

### ประเด็นที่ค้างไว้ (TODO / ขั้นตอนถัดไป)
- ทดสอบหน้าจอจริงบนเบราว์เซอร์สำหรับ `configSaveMode="manual"` (Save / Discard / Topbar indicator) และ `configLocked` (full / partial) เมื่อนำไปเชื่อมต่อกับแอปจริงหรือ Showcase


---

## 2026-12-27 — เพิ่ม JSDoc ครบทุก Public API, สร้าง `llms.txt` + `CHANGELOG.md` และเพิ่ม API Reference ใน `@nack/theme-benthic`

### ขอบเขตและเป้าหมาย
- ทำให้ `@nack/theme-benthic` อธิบายตัวเองได้ทั้งใน IDE (IntelliSense / `.d.ts`) และสำหรับ AI coding agents ที่อ่านแพ็กเกจจาก `node_modules`
- จัดทำ `packages/theme/llms.txt` แบบครบถ้วนสำหรับโปรเจกต์ปลายทาง (ทั้ง React + Vite และ Next.js App Router) และเริ่ม `packages/theme/CHANGELOG.md` ตั้งแต่เวอร์ชัน `1.0.0`

### การตัดสินใจที่ได้รับอนุมัติจากผู้ใช้
- **JSDoc & API Reference**: เพิ่ม JSDoc บน Public API, types และ helpers เพื่อให้ `tsup` emit เข้า `dist/*.d.ts` อัตโนมัติ พร้อมเพิ่มตาราง API Reference (`BenthicProvider`, `Layout`, `useLayout()`, `--benthic-*` CSS tokens) และอัปเดต `AI Coding Guide` ใน `packages/theme/README.md`
- **AI Guide & Changelog Packaging**: สร้าง `packages/theme/llms.txt` (ครอบคลุม install, `next.config.ts`, `postcss.config.mjs`, ห้ามซ้อน Provider, Mantine v10 breaking changes, Tailwind v4 bridge utilities, `<Layout />` + `AppMenuItem` + `<AppConfig simple />`, `useLayout()`/`useRouting()`, และ recipes จริง) และ `packages/theme/CHANGELOG.md` (`1.0.0`) พร้อมอนุมัติเพิ่ม `"llms.txt"` และ `"CHANGELOG.md"` ใน `"files"` และ `"./llms.txt"` ใน `"exports"` ของ `packages/theme/package.json`
- **Storybook**: ประเมินแล้วว่ายังไม่จำเป็น/ยังไม่คุ้มในระยะนี้เนื่องจาก UI หลักใช้ `@mantine/*` โดยตรงและมี `apps/showcase` (36 หน้า) อยู่แล้ว

### ไฟล์ที่สร้างและแก้ไข
- **Theme Package (`packages/theme`)**:
  - สร้างใหม่: `llms.txt`, `CHANGELOG.md`
  - แก้ไข: `package.json`, `README.md`, `src/types/layout.ts`, `src/config/storage.ts`, `src/routing/types.ts`, `src/server.ts`, `src/theme/presets.ts`, `src/lib/utils.ts`, `src/layout/context/layoutcontext.tsx`
- **Context**: `ai-contexts/session-log/README.md`, `ai-contexts/session-log/session-2026-W52.md`

### ผลการตรวจสอบจริง
- **Lint & Typecheck (`pnpm lint`)**: ผ่าน **0 errors, 0 warnings** ทั้ง monorepo
- **Theme Build (`pnpm build:theme`)**: ผ่าน และตรวจยืนยันแล้วว่า JSDoc ถูกส่งออกเข้า `dist/index.d.ts` (`18.63 KB`) และ `dist/server.d.ts` (`2.56 KB`)
- **Tarball Dry-Run (`pnpm --filter @nack/theme-benthic pack --dry-run`)**: ผ่าน — ยืนยันว่าไฟล์ใน tarball ประกอบด้วย `llms.txt`, `CHANGELOG.md`, `README.md`, `package.json` และ `dist/*` ครบถ้วน


---

## 2026-12-27 — เปลี่ยนสโคปเป็น `@nattawut-su/*`, ปรับเวอร์ชัน `0.1.0` และตั้งค่า GitHub Packages + GitHub Releases CI/CD

### ขอบเขตและเป้าหมาย
- แก้ blocker ด้านชื่อ `@scope` ให้ตรงกับ GitHub repository owner (`nattawut-su`) เพื่อ publish แพ็กเกจขึ้น GitHub Packages (`https://npm.pkg.github.com`) และสร้าง GitHub Releases อัตโนมัติได้
- ปรับทั้ง monorepo ให้ใช้สโคป `@nattawut-su/*` และเวอร์ชัน `0.1.0` สอดคล้องกัน พร้อมเพิ่ม GitHub Actions workflows สำหรับ CI และ Release

### การตัดสินใจที่ได้รับอนุมัติจากผู้ใช้
- **Package Naming & Versioning**: เปลี่ยน `@nack/theme-benthic` → `@nattawut-su/theme-benthic` และ `@nack/showcase` → `@nattawut-su/showcase` พร้อมปรับเวอร์ชันเป็น `0.1.0` ทั้ง 3 `package.json` และ `packages/theme/CHANGELOG.md`
- **Metadata & License**: กำหนด `"license": "UNLICENSED"`, เพิ่ม `repository`, `homepage`, `bugs`, `publishConfig` (`https://npm.pkg.github.com`), `prepublishOnly` (`pnpm build`), และแยก `exports` types (`import` `.d.ts` / `require` `.d.cts`) โดยคง `sourcemap: true` และ peer `@mantine/*@^10.0.0-alpha.1`
- **CI/CD Guardrails**: สร้าง `.github/workflows/ci.yml` (`lint`, `test`, `build` บน `main`) และ `.github/workflows/release.yml` (trigger `v*`, ตรวจ tag ตรง `package.json` version, ตรวจ commit อยู่บน `origin/main`, รัน `lint`/`test`/`build`, publish ขึ้น GitHub Packages, pack `.tgz`, ดึง notes จาก `CHANGELOG.md` โดย fallback `--generate-notes` และสร้าง GitHub Release พร้อมแนบ `.tgz`)
- **Docs & Docker**: ลบส่วน Migration เก่าออกจาก `packages/theme/README.md`, เพิ่มคู่มือ `.npmrc` สำหรับ GitHub Packages ใน `README.md` และ `llms.txt`, ปรับ `Dockerfile` และเอกสารให้ใช้ `pnpm@12.31.0`, และลบไฟล์ `nack-theme-benthic-1.0.0.tgz` เก่าที่ root
- **2-Step Release**: Push commit ขึ้น `main` ก่อนให้ CI ผ่าน จากนั้นค่อยสร้างและ push tag `v0.1.0`

### ไฟล์ที่สร้างและแก้ไข
- **Workflows**: สร้างใหม่ `.github/workflows/ci.yml`, `.github/workflows/release.yml`
- **Configs & Lockfile (ได้รับอนุมัติตาม `AGENTS.md` ข้อ 6)**: `package.json`, `packages/theme/package.json`, `apps/showcase/package.json`, `pnpm-lock.yaml`, `apps/showcase/next.config.ts`, `packages/theme/tsup.config.ts`, `packages/theme/tsconfig.json`, `packages/theme/vitest.config.ts`, `Dockerfile`
- **Source & Showcase**: `packages/theme/src/{adapters/next/NextBenthicProvider.tsx,__tests__/routing.test.tsx,config/storage.ts,layout/context/layoutcontext.tsx,types/layout.ts}` และไฟล์ Showcase ใน `apps/showcase/app/` ที่อ้างอิงแพ็กเกจ
- **Docs & Context**: `README.md`, `packages/theme/{README.md,llms.txt,CHANGELOG.md}`, `AGENTS.md`, `ai-contexts/{project-context.md,project-plan.md,project-ui-context.md,project-ui-rules.md,knowledge/README.md,session-log/session-2026-W52.md}`

### ผลการตรวจสอบจริง
- **Dependency Linking (`pnpm install`)**: ผ่าน (`pnpm@12.31.0`, อัปเดต `pnpm-lock.yaml` เชื่อม `@nattawut-su/theme-benthic <- packages/theme`)
- **Build (`pnpm build`)**: ผ่านทั้ง `@nattawut-su/theme-benthic` (ESM/CJS/d.ts/d.cts/CSS) และ `@nattawut-su/showcase` (36/36 routes)
- **Unit Tests (`pnpm test`)**: ผ่าน **4/4 files, 31/31 tests**
- **Lint & Typecheck (`pnpm lint`)**: ผ่าน **0 errors, 0 warnings** ทั้ง monorepo
- **Tarball Dry-Run (`pnpm --filter @nattawut-su/theme-benthic pack --dry-run`)**: ผ่าน (`@nattawut-su/theme-benthic@0.1.0` ครบทั้ง `dist/*`, `README.md`, `llms.txt`, `CHANGELOG.md`, `package.json`)
- **Browser MCP Visual Check & Human Acceptance (`HUMAN_ACCEPTED`)**: `NOT_VERIFIED`

---

## 2026-12-27 — เพิ่มความปลอดภัยให้ Theme Library, Next.js Showcase และ Docker

### ขอบเขตและการเปลี่ยนแปลง
- ตรวจ URL ของเมนูทั้ง 6 โหมด เมนูซ้อน Spotlight และ router ทั้ง native, Next.js และ custom โดยใช้กฎร่วมกัน รายการที่ไม่ผ่านไม่มีลิงก์และไม่เรียกคำสั่ง เพิ่ม `noopener noreferrer` สำหรับ `_blank` และตรวจค่าการตั้งค่าก่อนใช้กฎล็อก
- เพิ่ม security headers ปิด X-Powered-By และใช้ CSP แบบ dynamic พร้อม nonce ใหม่ต่อ HTML response ค่าเริ่มต้น production เป็น `report-only` ส่วน development และ test เป็น `off`
- Production แสดงชื่อและขนาดไฟล์ในเบราว์เซอร์เท่านั้น POST `/api/upload` ตอบ 404 ก่อนอ่าน body ส่วน development จำกัด 5 ไฟล์ ไฟล์ละ 5 MiB และทั้ง request รวม multipart ไม่เกิน 10 MiB
- ปรับ Docker และเอกสาร เพิ่ม[คู่มือความปลอดภัย](../../docs/security.md) พร้อมวิธีเปิดใช้ CSP และย้อนกลับ โดยไม่เปลี่ยน dependency หรือ lockfile

### ผลการตรวจสอบจริง
- `pnpm test` ผ่าน 48 tests และ `node --test apps/showcase/*.test.mjs` ผ่าน 7 tests รวม 55 tests ผ่าน TypeScript, ESLint และ production build
- Chrome เปิดครบ 32 หน้าในแต่ละโหมด `off`, `report-only` และ `enforce` ไม่พบ CSP violation หรือ hydration error ระหว่างตรวจ ทดสอบการนำทาง เมนูที่ถูกปฏิเสธด้วยเมาส์และคีย์บอร์ด Configurator, Spotlight, Modal, Drawer, Tooltip, Notifications, Charts, Data Grid, การคัดลอกไอคอน และการเลือกไฟล์โดยไม่มีคำขออัปโหลด
- เปรียบเทียบภาพ Dashboard และหน้า File ที่ความกว้าง 1440 และ 390 px ภาพ Dashboard ตรงกับ baseline ทั้งสองขนาด หน้า File เปลี่ยนในส่วนเดโม
- Docker build ผ่าน ทดสอบ standalone ด้วย UID 1001, `--cap-drop=ALL` และ `--security-opt=no-new-privileges` สลับจาก report-only เป็น enforce ด้วย image เดิมได้
- `pnpm audit --prod` ไม่พบรายการ ส่วน development พบ 7 รายการ (critical 2, high 1, moderate 3, low 1) บันทึกรุ่นที่แนะนำในคู่มือแล้ว ยังไม่ได้อัปเกรด
- `NOT_VERIFIED` สำหรับ HTTPS/HSTS ของระบบปลายทาง เบราว์เซอร์อื่น และการตรวจรับโดยผู้ใช้ ให้ทดสอบ deployment ก่อนเปิด enforce
