# บริบท UI ของโครงการ (Project UI Context)

บันทึกโครงสร้าง UI ของ Next.js App Router ที่มีผลจริงสำหรับแอปเป้าหมาย (`apps/showcase`) และแพ็กเกจธีม (`packages/theme`) โดยอ้างอิง path จาก source code จริง อ่านควบคู่กับ [กติกา UI ของโครงการ](project-ui-rules.md)

## การใช้ Layout ร่วมกัน

- ใน Showcase ใช้ Provider จาก `/next` ที่ Root Layout แล้วนำเข้า `Layout` จากแพ็กเกจหลักในกลุ่มเส้นทาง `(main)`
- ใน React + Vite ใช้ Provider และ Layout จากแพ็กเกจหลักทั้งคู่ หากใช้ React Router ให้วาง Provider ภายใน `BrowserRouter` แล้วส่ง `router={{ pathname, navigate, Link }}` เมื่อไม่ส่ง router ลิงก์ภายในจะโหลดหน้าใหม่ตามปกติของเบราว์เซอร์
- เมนูใช้ `to` สำหรับเส้นทางภายในและ `url` สำหรับลิงก์ภายนอก เมื่อ pathname เปลี่ยน Layout จะปิดเมนูมือถือและ Overlay

## ลำดับ App Router Layout (App Router Layout Chain)

| Workspace / Route Segment | Path ของ Layout หรือไฟล์พิเศษ | Slots ที่เปิดรับ (`children` / `@slot`) | ไฟล์พิเศษ (`loading`/`error`/`not-found`/`template`/`default`) | หลักฐานจาก Source |
|---|---|---|---|---|
| `apps/showcase` (Root) | `apps/showcase/app/layout.tsx` | `children` | ยังไม่พบ `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx` ที่ root (มีหน้าตัวอย่างที่ `(full-page)/pages/notfound/page.tsx`) | `apps/showcase/app/layout.tsx`, `scan-nextjs-app` |
| `apps/showcase` (`(main)` route group) | `apps/showcase/app/(main)/layout.tsx` | `children` | ไม่มีไฟล์พิเศษเพิ่มเติม | `apps/showcase/app/(main)/layout.tsx` (ครอบด้วย `<Layout>` จาก `@nattawut-su/theme-benthic`) |
| `apps/showcase` (`(full-page)` route group) | `apps/showcase/app/(full-page)/layout.tsx` | `children` | ไม่มีไฟล์พิเศษเพิ่มเติม | `apps/showcase/app/(full-page)/layout.tsx` (เรนเดอร์ `{children}` + `<AppConfig simple />`) |
| `apps/showcase` (`api/upload`) | `apps/showcase/app/api/upload/route.ts` | ไม่มี (Route Handler `POST`) | ไม่มี | `apps/showcase/app/api/upload/route.ts` |

## ขอบเขต Server, Client, Server Actions และ UI Providers

| ขอบเขต / Provider | Path ของไฟล์ | Directive / Boundary (`SERVER_DEFAULT` / `CLIENT` / `SERVER_ACTION`) | ระดับที่ mount / หน้าที่ | หลักฐานจาก Source |
|---|---|---|---|---|
| Root HTML + ColorSchemeScript | `apps/showcase/app/layout.tsx` | `SERVER_DEFAULT` (ไม่มี `'use client'`) | Root layout — ใช้ `BenthicColorSchemeScript` และ `mantineHtmlProps` จาก `@nattawut-su/theme-benthic/server` และ mount `BenthicProvider` จาก `@nattawut-su/theme-benthic/next` | `apps/showcase/app/layout.tsx`, `packages/theme/src/server.ts` |
| RSC Server Entrypoint | `packages/theme/src/server.ts` | `SERVER_DEFAULT` (tsup build แยกโดยไม่มี `"use client"` banner) | Package subpath `@nattawut-su/theme-benthic/server` | `packages/theme/src/server.ts`, `packages/theme/tsup.config.ts` |
| Next.js Adapter | `packages/theme/src/adapters/next/NextBenthicProvider.tsx` | `CLIENT` | อ่าน `usePathname()` และ `useRouter()` แล้วส่ง adapter พร้อม `next/link` ให้ Provider ส่วนกลาง | `packages/theme/src/next.ts` |
| Routing Context | `packages/theme/src/routing/RoutingContext.tsx` | `CLIENT` | `RoutingProvider` อยู่ใน `LayoutBridge` ให้ Layout, เมนู, Topbar และ Spotlight ใช้ router ร่วมกัน | `packages/theme/src/layout/context/layoutcontext.tsx` |
| Theme & UI Provider Stack | `packages/theme/src/layout/context/layoutcontext.tsx` | `CLIENT` (`'use client'`) | Mount ใน Root layout ผ่าน `BenthicProvider` — ครอบ `MantineProvider` (`localStorageColorSchemeManager`), `ModalsProvider`, `Notifications`, และ `LayoutContext` (persist `LayoutConfig` ใน `localStorage`) | `packages/theme/src/layout/context/layoutcontext.tsx` |
| Main App Shell Layout | `apps/showcase/app/(main)/layout.tsx` | `CLIENT` (`'use client'`) | Route group `(main)` — ส่ง `showcaseMenu`, `topbarActions`, `userMenu`, `enableSpotlight` ให้ `<Layout />` | `apps/showcase/app/(main)/layout.tsx` |
| Full-Page Layout | `apps/showcase/app/(full-page)/layout.tsx` | `SERVER_DEFAULT` (เรนเดอร์ client leaf `<AppConfig simple />`) | Route group `(full-page)` สำหรับ `/landing`, `/auth/*`, `/pages/notfound` | `apps/showcase/app/(full-page)/layout.tsx` |
| Menu State Provider | `packages/theme/src/layout/context/menucontext.tsx` | `CLIENT` (`'use client'`) | Mount ภายใน `AppMenu` เพื่อเก็บสถานะ `activeMenu` | `packages/theme/src/layout/AppMenu.tsx` |
| Upload API Route Handler | `apps/showcase/app/api/upload/route.ts` | `SERVER_DEFAULT` (App Router `POST` handler) | Endpoint `/api/upload` รับ `FormData` จากหน้า `/uikit/file` | `apps/showcase/app/api/upload/route.ts` |
| Server Actions (`*.actions.ts`) | ยังไม่พบใน repository | `TODO` | ยังไม่มีไฟล์ `'use server'` ในโครงการ | ตรวจโครงสร้าง `apps/showcase/app/` |

## การประเมินความพร้อมแยกตามส่วน (Readiness by Part)

สภาพเริ่มต้น: โครงการใหม่ที่สร้างโครงสร้าง monorepo (`packages/theme` + `apps/showcase`) เสร็จแล้ว มีโค้ดและชุดทดสอบเบื้องต้น แต่ยังไม่ได้ผ่านการตรวจภาพหน้าจอผ่าน Browser MCP และการตรวจรับโดยคน (`HUMAN_ACCEPTED`)

| ส่วน / Workspace | Path ที่มีอยู่และจุดเรียกใช้ | ความพร้อม / หลักฐาน | แนวทางดำเนินการ | Dependencies | สถานะตรวจรับโดยคน / หลักฐาน |
|---|---|---|---|---|---|
| Root Layout & Providers (`apps/showcase`) | `apps/showcase/app/layout.tsx` → `BenthicColorSchemeScript` + `BenthicProvider` | มีไฟล์ครบ, `pnpm build` ผ่าน | `reuse` | `@nattawut-su/theme-benthic/next`, `@nattawut-su/theme-benthic/server` | `NOT_VERIFIED` (รอการตรวจรับโดยคน ดู[ผลตรวจทางเทคนิค](project-plan.md)) |
| Main Shell (`packages/theme` + `(main)`) | `packages/theme/src/layout/layout.tsx` เรียกใช้ใน `apps/showcase/app/(main)/layout.tsx` | มีไฟล์ครบ (`AppShell` 6 menu types `static`/`overlay`/`slim`/`slim-plus`/`horizontal`/`inline`, `AppTopbar`, `AppHorizontalMenu`, `AppConfig`, `AppSpotlight`), Vitest 17/17 ผ่าน | `reuse` / `extend` ตามความต้องการงานใหม่ | `@mantine/core`, `@mantine/spotlight`, `@mantine/notifications`, `@mantine/modals` | ผู้ใช้ทดสอบผ่าน dev server แล้ว (`Browser MCP` formal check ยัง `NOT_VERIFIED`) |
| Full-Page Shell (`(full-page)`) | `apps/showcase/app/(full-page)/layout.tsx` → `AppConfig simple` | มีไฟล์ครบ, `pnpm build` ผ่าน | `reuse` | `@nattawut-su/theme-benthic` | `NOT_VERIFIED` |
| Theme Presets & Split Stylesheets (`packages/theme`) | `packages/theme/src/theme/presets.ts`, `src/styles/theme.css`, `src/styles/tailwind.css` | มีไฟล์ครบ, `pnpm build:theme` ส่งออก `dist/styles.css` + `dist/tailwind.css` | `reuse` / `extend` (ผ่าน `design-token-sync` เมื่อมี design source) | Mantine v10 `styles.layer.css`, Tailwind CSS v4 | `NOT_VERIFIED` |
| Showcase Pages (`apps/showcase`) | `apps/showcase/app/(main)/*`, `apps/showcase/app/(full-page)/*` (35 routes) | มีไฟล์ครบและ build ผ่านทั้งหมด | `reuse` เป็น reference | `@nattawut-su/theme-benthic`, `@mantine/*` | `NOT_VERIFIED` |

## พื้นที่ Layout ที่ใช้ร่วมกัน (Shared Layout Regions)

| Workspace / Layout | พื้นที่และบทบาท | เจ้าของที่เรนเดอร์และ Path | Props / Slots ที่หน้าหรือ layout ส่งให้ | อ้างอิง Design / Storybook | หลักฐานโค้ด | การตรวจการเรนเดอร์จริง |
|---|---|---|---|---|---|---|
| `apps/showcase` / `(main)/layout.tsx` | App Topbar (โลโก้, ปุ่มสลับเมนู, slot `inlineMenu` สำหรับโหมด `Inline`, Spotlight trigger, slot ปุ่มลัด, ปุ่มสลับ Light/Dark, เมนูผู้ใช้, ปุ่มเปิด Configurator) | `packages/theme/src/layout/AppTopbar.tsx` (ภายใน `AppShell.Header` สูง `64px` หรือ `{ base: 64, lg: 108 }` เมื่อใช้โหมด `Horizontal`) | `brandName`, `brandLogo`, `inlineMenu`, `topbarActions`, `userMenu`, `enableSpotlight`, `showColorSchemeToggle`, `showConfigButton` | TODO | `packages/theme/src/layout/AppTopbar.tsx`, `apps/showcase/app/(main)/layout.tsx` | ผู้ใช้ทดสอบ dev server แล้ว (`Browser MCP`: `NOT_VERIFIED`) |
| `apps/showcase` / `(main)/layout.tsx` | App Sidebar & Horizontal Navigation (รองรับ 6 Menu Types: `static` `272px`, `overlay` `Drawer`, `slim` `76px` icon+Tooltip/flyout, `slim-plus` `104px` icon+label/flyout, `horizontal` แถบใต้ Topbar, `inline` ในแถว Topbar) | `packages/theme/src/layout/AppSidebar.tsx`, `AppMenu.tsx`, `AppMenuitem.tsx`, `AppHorizontalMenu.tsx` | `menuModel` (`AppMenuItem[]`), `variant`, `onNavigate` | TODO | `packages/theme/src/layout/AppSidebar.tsx`, `packages/theme/src/layout/AppMenuitem.tsx`, `packages/theme/src/layout/AppHorizontalMenu.tsx` | ผู้ใช้ทดสอบ dev server แล้ว (`Browser MCP`: `NOT_VERIFIED`) |
| `apps/showcase` / `(main)/layout.tsx` | App Footer (แถบท้ายเนื้อหา) | `packages/theme/src/layout/AppFooter.tsx` | `brandName` หรือ override ผ่าน `LayoutProps.footer` | TODO | `packages/theme/src/layout/AppFooter.tsx` | `NOT_VERIFIED` |
| `apps/showcase` / `(main)` & `(full-page)` | Theme Configurator Drawer (ปรับ Scale `12`–`16`, Radius `xs`–`xl`, Menu Type 6 แบบ, Topbar Style `brand`/`surface`, Color Scheme, 6 OKLCH Presets, Reset) | `packages/theme/src/layout/AppConfig.tsx` | `simple?: boolean` (`true` ใน `(full-page)` ซ่อน Menu Type และ Topbar Style) | TODO | `packages/theme/src/layout/AppConfig.tsx` | ผู้ใช้ทดสอบ dev server แล้ว (`Browser MCP`: `NOT_VERIFIED`) |
| `apps/showcase` / `(main)/layout.tsx` | Command Spotlight (`Ctrl+K` / `/`) | `packages/theme/src/layout/AppSpotlight.tsx` | `menuModel`, `extraActions` (`spotlightActions`) | TODO | `packages/theme/src/layout/AppSpotlight.tsx` | `NOT_VERIFIED` |

## Stylesheets และ Fonts ระดับ Global / Theme ที่โหลดโดย Layouts

| Workspace / Layout | ทรัพยากร (CSS / Theme / Font) และเจ้าของ | ลำดับการโหลดที่ตรวจพบ / หลักฐานจาก Source |
|---|---|---|
| `apps/showcase/app/layout.tsx` | `apps/showcase/app/globals.css` (เจ้าของ: `apps/showcase`) | 1. ประกาศ `@layer theme, base, mantine, components, utilities;` → 2. `@import 'tailwindcss';` → 3. `@import '@nattawut-su/theme-benthic/styles.css';` → 4. `@import '@mantine/charts/styles.layer.css';` → 5. `@import '@mantine/data-grid/styles.layer.css';` → 6. `@import '@nattawut-su/theme-benthic/tailwind.css';` |
| `packages/theme` (`dist/styles.css`) | `packages/theme/src/styles/theme.css` (เจ้าของ: `@nattawut-su/theme-benthic`) | โหลด `@mantine/core/styles.layer.css`, `@mantine/notifications/styles.layer.css`, `@mantine/spotlight/styles.layer.css` เข้า `@layer mantine` ตามด้วย Benthic semantic variables (`:root`, `[data-mantine-color-scheme='dark']`, `[data-theme-preset='...']`, `[data-topbar-style='surface']`) และ layout classes |
| `packages/theme` (`dist/tailwind.css`) | `packages/theme/src/styles/tailwind.css` (เจ้าของ: `@nattawut-su/theme-benthic`) | โหลด opt-in bridge สำหรับ Tailwind CSS v4: `@custom-variant dark` ผูกกับ `[data-mantine-color-scheme='dark']` และ `@theme inline` map token ไปยังตัวแปร Mantine/Benthic |
| `apps/showcase/postcss.config.mjs` | PostCSS plugins (เจ้าของ: `apps/showcase`) | โหลดตามลำดับ: `postcss-preset-mantine` → `postcss-simple-vars` (`mantine-breakpoint-xs..xl`) → `@tailwindcss/postcss` |
| Fonts (`packages/theme/src/theme/presets.ts`) | System UI font stack (`--font-sans`, `--font-mono`); ยังไม่มี `next/font/google` หรือ `next/font/local` | กำหนดใน `createBenthicTheme` (`packages/theme/src/theme/presets.ts`) |

อ้างอิงบทบาทไฟล์ token และ override อย่างเป็นทางการได้ในหัวข้อ 4 ของ [กติกา UI ของโครงการ](project-ui-rules.md)
