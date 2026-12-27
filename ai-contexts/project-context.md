# บริบทโครงการ (Project Context)

## 1. ภาพรวมโครงการ

| หัวข้อ | ข้อมูล | แหล่งอ้างอิง / สถานะการตรวจสอบ |
|---|---|---|
| ชื่อโครงการ | Benthic React Theme (`theme-benthic-monorepo`, private workspace) | `package.json`, `README.md` |
| วัตถุประสงค์ | Monorepo สำหรับพัฒนา React Theme Library สำหรับ React + Vite และ Next.js App Router (`@nattawut-su/theme-benthic`) บน Mantine v10 Alpha (`10.0.0-alpha.1`) พร้อม `AppShell` 3 โหมด, 6 OKLCH presets, split CSS exports (`styles.css` + `tailwind.css`) คู่กับแอปตัวอย่าง (`@nattawut-su/showcase`) | `README.md`, `packages/theme/README.md` |
| ผู้ใช้งานหลัก | TODO (รอยืนยันกลุ่มผู้ใช้งานเป้าหมาย เช่น ทีมพัฒนาภายในหรือผู้บริโภคแพ็กเกจธีมภายนอก) | TODO |
| ขอบเขต workspace / แอปเป้าหมาย | แอปเป้าหมาย: `apps/showcase` (`@nattawut-su/showcase`) ร่วมกับ workspace library `packages/theme` (`@nattawut-su/theme-benthic`); เอกสาร context อยู่ที่ `root ของ repository` | ตรวจจาก `pnpm-workspace.yaml` และคำขอผู้ใช้ |

## 2. บริบททางเทคนิค (Technical Context)

| หมวดหมู่ | เวอร์ชัน, คำสั่ง หรือ path | หลักฐาน / สถานะการตรวจสอบ |
|---|---|---|
| Target stack | `react-nextjs` | `apps/showcase/package.json`, `apps/showcase/tsconfig.json`, `apps/showcase/app/layout.tsx` |
| Package manager & workspace | `pnpm@12.31.0` (`engines`: `node >=20.0.0`, `pnpm >=10.0.0`); `pnpm-workspace.yaml` (`apps/*`, `packages/*`, `allowBuilds.esbuild: true`); `pnpm-lock.yaml` (`effective_version: NOT_VERIFIED`) | `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml` |
| Next.js | `^16.5.1` (`declared_range` ใน `apps/showcase` และ `devDependencies` ของ `packages/theme`; optional peer `>=15.0.0` เฉพาะเมื่อใช้ `@nattawut-su/theme-benthic/next`; `effective_version: NOT_VERIFIED`) | `apps/showcase/package.json`, `packages/theme/package.json` |
| React / React DOM | `^19.3.1` (`declared_range`; `peerDependencies`: `^19.2.0`; `effective_version: NOT_VERIFIED`) | `apps/showcase/package.json`, `packages/theme/package.json` |
| TypeScript (`tsconfig.json`) | `^5.8.3` (`declared_range`; `effective_version: NOT_VERIFIED`); `"strict": true`, `"jsx": "react-jsx"`, `"moduleResolution": "bundler"`/`"Bundler"`, `paths`: `@/* -> ./*` (`apps/showcase`) และ `@/* -> ./src/*` (`packages/theme`) | `package.json`, `apps/showcase/tsconfig.json`, `packages/theme/tsconfig.json` |
| การตั้งค่า Next.js (`next.config.ts`) | `output: 'standalone'`, `transpilePackages: ['@nattawut-su/theme-benthic']`, `experimental.optimizePackageImports` สำหรับ `@mantine/{core,hooks,notifications,modals,spotlight,charts,data-grid}` | `apps/showcase/next.config.ts` |
| ระบบ Styling และ Theme | `packages/theme` ใช้ Mantine v10 Style Props + standard CSS (`@layer theme, base, mantine, components, utilities;` + `@mantine/{core,notifications,spotlight}/styles.layer.css`); แยกส่งออก `dist/styles.css` (ไม่ต้องใช้ Tailwind) และ `dist/tailwind.css` (`@custom-variant dark` + `@theme inline`); `apps/showcase` ใช้ Tailwind CSS `^4.1.0` + `@tailwindcss/postcss ^4.1.0` + `postcss-preset-mantine ^1.18.0` + `postcss-simple-vars ^7.0.1` พร้อมโหลด `@mantine/charts/styles.layer.css` และ `@mantine/data-grid/styles.layer.css` เพิ่มเติม | `packages/theme/src/styles/theme.css`, `packages/theme/src/styles/tailwind.css`, `apps/showcase/postcss.config.mjs`, `apps/showcase/app/globals.css` |
| UI component library | `@nattawut-su/theme-benthic` (`workspace:*`) ให้ Layout Shell, `BenthicProvider` และ tokens โดยกำหนด `@mantine/{core,notifications,modals,spotlight}` (`^10.0.0-alpha.1`) เป็น `peerDependencies` และคง `lucide-react`, `clsx`, `tailwind-merge` ใน `dependencies`; `apps/showcase` import Mantine จาก `@mantine/*` โดยตรง (ประกาศ `10.0.0-alpha.1` รวมถึง `hooks`, `charts` + `recharts ^3.11.3` และ `data-grid` + `@tanstack/{react-table,match-sorter-utils,react-virtual}`) | `packages/theme/package.json`, `apps/showcase/package.json`, `packages/theme/src/index.ts` |
| Library bundler | `tsup ^8.5.0` (แยก 2 build configs: client entries `index`/`next` พร้อม `"use client"` banner และ RSC entry `server` โดยไม่มี `"use client"`; externalize `@nattawut-su/theme-benthic` เพื่อให้ `/next` ใช้ Context เดียวกับ entry หลัก รวมถึง `@mantine/{core,notifications,modals,spotlight}`, `lucide-react`, `react`, `next`) | `packages/theme/package.json`, `packages/theme/tsup.config.ts` |
| Storybook | ไม่พบใน repository (ไม่มี `.storybook/`, `*.stories.tsx` หรือ `@storybook/*`); published URL: `TODO` | ตรวจจาก `scan-nextjs-project` และโครงสร้างโฟลเดอร์ |
| Icons / Notifications / Modals / Spotlight / Charts / DataGrid / Forms / State | Icons: `lucide-react ^1.91.0`; Peer Mantine v10 (`^10.0.0-alpha.1`): `@mantine/core`, `@mantine/notifications`, `@mantine/modals`, `@mantine/spotlight`; Optional ใน Showcase: `@mantine/hooks`, `@mantine/charts` + `recharts ^3.11.3`, `@mantine/data-grid` + `@tanstack/{react-table,match-sorter-utils,react-virtual}`; Forms/Validation และ State/Data library เพิ่มเติม: `TODO` (ยังไม่พบใน `package.json`) | `packages/theme/package.json`, `apps/showcase/package.json` |
| คำสั่ง Dev | `pnpm dev` (build theme + รัน showcase), `pnpm dev:theme`, `pnpm dev:showcase` | `package.json` |
| คำสั่ง Typecheck, Lint & Format | `pnpm lint` (`tsc --noEmit` ใน `packages/theme` และ `eslint .` ใน `apps/showcase` ด้วย ESLint `^9.25.0` + `eslint-config-next ^16.5.1`), `pnpm format` (`prettier ^3.5.3`) | `package.json`, `packages/theme/package.json`, `apps/showcase/package.json`, `apps/showcase/eslint.config.mjs` |
| คำสั่ง Build & Pack | `pnpm build`, `pnpm build:theme`, `pnpm build:showcase`, `pnpm pack:theme`, `pnpm start` | `package.json` |
| คำสั่ง Test | `pnpm test` / `pnpm test:theme` (`vitest run` ใน `packages/theme` ด้วย `vitest ^3.1.0`, `@testing-library/react ^16.3.0`, `@testing-library/jest-dom ^6.6.3`, `jsdom ^26.1.0`); E2E test runner (เช่น Playwright): `TODO` | `package.json`, `packages/theme/package.json`, `packages/theme/vitest.config.ts` |
| การตั้งค่า Container | `Dockerfile` แบบ multi-stage (`base`, `deps`, `builder`, `runner`) บน `node:24-alpine` + `pnpm@12.31.0` สำหรับรัน Next.js standalone server (`apps/showcase/server.js`) พอร์ต `3000` และ `.dockerignore` ยกเว้น `**/node_modules`, `**/.next`, `**/dist` | `Dockerfile`, `.dockerignore` |
| ตำแหน่ง Source และ Assets | App Router: `apps/showcase/app/`, Demo/Helpers: `apps/showcase/demo/`, Types: `apps/showcase/types/`, Static assets: `apps/showcase/public/`; Theme source: `packages/theme/src/` | ตรวจจากโครงสร้าง workspace |

หมายเหตุ: คำสั่งที่พบใน `package.json` เป็นข้อมูลจากไฟล์ประกาศ แยกจากการยืนยันผลตรวจจริงและไม่แทนการตรวจรับหน้าจอโดยคน (`HUMAN_ACCEPTED`)

แพ็กเกจหลักใช้กับ React ได้โดยไม่ต้องติดตั้ง Next.js หรือ React Router แอปที่ใช้ React Router ส่ง `pathname`, `navigate` และ `Link` ผ่าน prop `router` ของ `BenthicProvider` ดู[ตัวอย่างการเชื่อมต่อ](../packages/theme/README.md) โปรเจกต์ Vite ที่ใช้ทดสอบแยกอยู่นอก workspace

### บันทึกขอบเขต Next.js App Router & TypeScript (Boundary Record)

| Target app / workspace | สถานะ Router และ TypeScript | รูปแบบโครงสร้างโครงการ | Package manager และหลักฐาน | ประเด็นที่ยังไม่คลี่คลาย / การตรวจถัดไป |
|---|---|---|---|---|
| `apps/showcase` (`@nattawut-su/showcase`) | `App Router + TypeScript` (มี `apps/showcase/app/` และไม่มี root `pages/` หรือ `src/pages/`) | `Custom` (`app/`, `demo/`, `types/`, `public/` ที่ระดับ workspace โดยไม่ใช้ `src/`) | `pnpm` (`pnpm-workspace.yaml`, `pnpm-lock.yaml`, `apps/showcase/package.json`, `apps/showcase/tsconfig.json`, `apps/showcase/app/layout.tsx`) | `effective_version: NOT_VERIFIED` จาก lockfile; ยังไม่ได้ตรวจหน้าจอจริงด้วย Browser MCP และยังไม่มี `HUMAN_ACCEPTED` |
| `packages/theme` (`@nattawut-su/theme-benthic`) | Library package (`TypeScript`, ไม่มี App Router) | Library structure (`src/layout/`, `src/routing/`, `src/adapters/next/`, `src/theme/`, `src/styles/`, `src/lib/`, `src/types/`, `src/__tests__/`, `src/{index,next,server,charts,hooks}.ts`) | `pnpm` (`packages/theme/package.json`, `packages/theme/tsconfig.json`, `packages/theme/tsup.config.ts`) | `effective_version: NOT_VERIFIED` จาก lockfile; พึ่งพา Mantine v10 alpha (`10.0.0-alpha.1`) ซึ่งอาจมี breaking changes เมื่ออัปเกรด alpha ถัดไป |

### ความหมายของโฟลเดอร์ (Folder Meaning)

| Workspace / Package เจ้าของ | Path สัมพัทธ์จาก repository | บทบาทหน้าที่ | Workspace ที่เรียกใช้ | หลักฐาน / สถานะการตรวจสอบ |
|---|---|---|---|---|
| `root ของ repository` | `package.json`, `pnpm-workspace.yaml`, `Dockerfile`, `.dockerignore` | สคริปต์กลางของ monorepo, การประกาศ workspace (`apps/*`, `packages/*`) และ Docker standalone build | `apps/showcase`, `packages/theme` | ตรวจไฟล์แล้ว |
| `root ของ repository` | `README.md`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `ai-contexts/` | เอกสารภาพรวมสำหรับคน, กติกาหลักและบริบทสำหรับ AI Agent | ทั้ง monorepo | ตรวจไฟล์แล้ว (เอกสาร context สร้างในรอบ Initialize นี้) |
| `apps/showcase` | `apps/showcase/app/` | Next.js App Router (`layout.tsx`, `globals.css`, `(main)/`, `(full-page)/`, `api/upload/route.ts`) | `apps/showcase` | ตรวจด้วย `scan-nextjs-app` และตรวจไฟล์หลักแล้ว |
| `apps/showcase` | `apps/showcase/demo/` | Component และ service จำลองข้อมูลสำหรับหน้าตัวอย่าง (`demo/components/BlockViewer.tsx`, `demo/service/*`) | `apps/showcase` | ตรวจโครงสร้างและ `BlockViewer.tsx` แล้ว |
| `apps/showcase` | `apps/showcase/public/` | Static assets (`demo/data/`, `demo/images/`, `layout/images/`) | `apps/showcase` | ตรวจโครงสร้างโฟลเดอร์แล้ว |
| `apps/showcase` | `apps/showcase/types/` | TypeScript definitions สำหรับแอปตัวอย่าง (`demo.d.ts`, `index.ts`) | `apps/showcase` | ตรวจรายชื่อไฟล์แล้ว |
| `packages/theme` | `packages/theme/src/routing/` | `BenthicRouter`, `BenthicLinkProps`, `useRouting` และลิงก์เบราว์เซอร์เมื่อไม่ได้ส่ง router | React รวมถึง Vite | `RoutingContext.tsx`, `types.ts` |
| `packages/theme` | `packages/theme/src/adapters/next/` | เชื่อม `next/link` และ `next/navigation` กับ Provider ส่วนกลางผ่าน `/next` | Next.js App Router | `NextBenthicProvider.tsx` |
| `packages/theme` | `packages/theme/src/layout/` | Layout shell บน Mantine v10 `AppShell` (`Layout`, `AppTopbar`, `AppSidebar`, `AppMenu`, `AppMenuitem`, `AppFooter`, `AppConfig`, `AppSpotlight`) และ Context (`BenthicProvider`, `LayoutProvider`, `MenuProvider`) | `apps/showcase` และโปรเจกต์ภายนอก | ตรวจไฟล์ทั้งหมดแล้ว |
| `packages/theme` | `packages/theme/src/theme/presets.ts` | กำหนด 6 OKLCH color presets (custom `benthic` 10-shade tuple + Mantine v10 `teal`, `indigo`, `green`, `orange`, `pink`) และ `createBenthicTheme` | `packages/theme`, `apps/showcase` และโปรเจกต์ภายนอก | ตรวจไฟล์แล้ว |
| `packages/theme` | `packages/theme/src/styles/` | `theme.css` (ส่งออกเป็น `dist/styles.css` แบบ standard layered CSS + Mantine layers) และ `tailwind.css` (ส่งออกเป็น `dist/tailwind.css` เป็น Tailwind v4 `@theme inline` + `@custom-variant dark` bridge) | `apps/showcase` (ผ่าน `app/globals.css`) และโปรเจกต์ภายนอก | ตรวจทั้ง 2 ไฟล์และ `scan-nextjs-project` แล้ว |
| `packages/theme` | `packages/theme/src/{index,next,server}.ts` | Entrypoints ของแพ็กเกจ (`.` React client สำหรับ Layout/Provider/Presets, `./next` Next.js Provider, `./server` RSC-safe สำหรับ `BenthicColorSchemeScript` และ `mantineHtmlProps`) | `apps/showcase` และโปรเจกต์ภายนอก | ตรวจไฟล์แล้ว |
| `packages/theme` | `packages/theme/src/__tests__/`, `packages/theme/README.md` | ชุดทดสอบ Vitest (`presets.test.ts`, `provider.test.tsx`, `layout.test.tsx`, `routing.test.tsx`) และคู่มือ API ของแพ็กเกจ (เอกสารทีมเดิมที่คงไว้) | `packages/theme` | ตรวจไฟล์แล้ว |

เอกสารทีมเดิมที่คงไว้และเชื่อมโยง: [README.md](../README.md) และ [packages/theme/README.md](../packages/theme/README.md)

ดู [บริบท UI ของโครงการ](project-ui-context.md) สำหรับรายละเอียดลำดับ App Router layout, ขอบเขต Server/Client/Provider, พื้นที่ที่ใช้ร่วมกัน และลำดับการโหลด stylesheet/font

## 3. แหล่งข้อมูล Design (Design Sources)

### แหล่งอ้างอิงหลักด้าน Design

- สถานะการสำรวจแหล่ง Design: `TODO` (ยังไม่ได้ระบุแหล่ง Design เช่น Figma, Stitch หรือเอกสารภาพอ้างอิง)
- ผู้ตัดสินใจเมื่อแหล่ง Design ขัดแย้งกัน: `TODO` (ระบุชื่อหรือบทบาท)

| แพลตฟอร์ม / ประเภทแหล่งข้อมูล | URL หรือ Local Path | ขอบเขตแอป / workspace / หน้าจอ | บทบาท (หลัก / สนับสนุน) | ที่มา / สถานะการตรวจสอบ |
|---|---|---|---|---|

*(เพิ่มแถวเฉพาะแหล่งข้อมูลที่ยืนยันแล้วเท่านั้น หากทีมยืนยันว่าไม่มีแหล่ง Design ให้บันทึกเป็นข้อความยืนยันอย่างชัดเจน)*

## 4. มาตรฐาน UI (UI Standards)

- แหล่งกติกา: มาตรฐานเริ่มต้นสำหรับ `react-nextjs` ใน [กติกา UI ของโครงการ](project-ui-rules.md) ร่วมกับแนวทางการใช้งานแพ็กเกจใน `packages/theme/README.md`
- แหล่งอ้างอิง Storybook / Design System: ยังไม่พบ Storybook ใน repository; ใช้แอป `@nattawut-su/showcase` และ `packages/theme/README.md` เป็นตัวอย่างการใช้งานปัจจุบัน (`TODO` หากมี Storybook ภายนอก)
- แหล่ง Theme / Design Tokens: `packages/theme/src/styles/theme.css` (`@nattawut-su/theme-benthic/styles.css`), `packages/theme/src/styles/tailwind.css` (`@nattawut-su/theme-benthic/tailwind.css`) และ `packages/theme/src/theme/presets.ts`
- แนวทาง Component: ใช้ Layout Shell และ `BenthicProvider` จาก `@nattawut-su/theme-benthic` ร่วมกับ Mantine v10 ที่ import โดยตรงจาก `@mantine/*` (`core`, `notifications`, `modals`, `spotlight` เป็น peer `^10.0.0-alpha.1` ส่วน `hooks`, `charts`, `data-grid` เป็น optional ในแอป) โดยคง Mantine Style Props + CSS ภายใน `packages/theme` (ไม่ต้องใช้ Tailwind `@source`) และใช้ Tailwind v4 utilities ร่วมใน `apps/showcase`
- หน้าจอ/Component ตัวอย่างอ้างอิงและขอบเขต: `apps/showcase/app/(main)/page.tsx` และกลุ่ม `apps/showcase/app/(main)/uikit/*` (ระดับแอปตัวอย่าง; `TODO` หากทีมกำหนดหน้าจอ reference เฉพาะสำหรับงานใหม่)
- รายละเอียดกติกา: [กติกา UI ของโครงการ](project-ui-rules.md)
- ดัชนีแผนที่ Tokens / Components / Icons: [ดัชนีองค์ความรู้](knowledge/README.md)

## 5. ขอบเขต AI และการอนุมัติ (AI Scope and Approval)

- งานที่อนุญาตให้ AI ดำเนินการ: `TODO` (รอยืนยันขอบเขตสำหรับงานพัฒนาโค้ดในรอบถัดไป; รอบ bootstrap นี้จำกัดเฉพาะเอกสาร context)
- การเปลี่ยนแปลงที่ห้ามทำโดยไม่ได้รับอนุมัติ: ห้ามติดตั้งแพ็กเกจหรือแก้ `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `apps/showcase/next.config.ts`, `packages/theme/tsup.config.ts`, `.env*`, `.npmrc` และห้ามเปลี่ยน API/contract/auth โดยไม่ได้รับอนุมัติ (`TODO` ยืนยันข้อจำกัดเพิ่มเติมของทีม)
- จุดตรวจอนุมัติของโครงการ: `TODO` (ยืนยันผู้อนุมัติสำหรับ shared layout, theme tokens ใน `packages/theme` และหน้าจอใหม่)
- แนวทางตรวจ Runtime (local dev server / Docker): รองรับทั้ง `pnpm dev` พอร์ต `3000` และ Docker standalone (`Dockerfile`) พอร์ต `3000` (`TODO` ยืนยันแนวทางหลักของทีม)
- วิธีทดสอบ UI: ใช้ Browser MCP ที่ได้รับอนุญาตเท่านั้น (**Playwright MCP** ก่อน แล้วจึง **Chrome DevTools MCP**; หากไม่พร้อมใช้งานรายงาน `NOT_VERIFIED`) โดยแยกผลตรวจโครงสร้าง/unit test/lint/build ออกจากผลตรวจหน้าจอจริง
- สิทธิ์เข้าถึง Browser / URL เป้าหมาย / ข้อจำกัด: `TODO` (เคารพสิทธิ์ host และขอบเขตที่ผู้ใช้อนุญาต)
- รูปแบบการรายงานผล: กระชับ ชี้ไฟล์ที่แก้ ผลตรวจจริง และจุดที่ต้องรีวิวแทนการคัดลอกเอกสารทั้งฉบับ
- กติกาที่มีผลบังคับ: [AGENTS.md](../AGENTS.md)
- แหล่ง Business Rules: [ดัชนีข้อกำหนดและ Business Rules](documents/INDEX.md)

งาน `project-bootstrap` จำกัดเฉพาะการจัดเตรียมเอกสาร context เท่านั้น ไม่ถือเป็นสิทธิ์ในการแก้ source code แอป, ติดตั้งแพ็กเกจ หรือเขียนไฟล์ session/progress log รายสัปดาห์

## 6. ผู้รับผิดชอบและการตรวจสอบ (Ownership and Verification)

| ความรับผิดชอบ | บุคคลหรือบทบาท | แหล่งยืนยัน |
|---|---|---|
| การตัดสินใจด้าน Design | TODO | TODO |
| การอนุมัติกติกา UI และ Theme Library (`@nattawut-su/theme-benthic`) | TODO | TODO |
| ข้อกำหนดทางธุรกิจ (Business Requirements) | TODO | TODO |

| ประเด็นเปิด / ข้อขัดแย้งที่พบ | ผู้รับผิดชอบ (ถ้าทราบ) | หลักฐาน / ขั้นตอนตรวจสอบถัดไป |
|---|---|---|
| แพ็กเกจ Mantine v10 (`10.0.0-alpha.1`) เป็นเวอร์ชัน alpha ที่มี API เปลี่ยนจาก v8/v9 (เช่น `Grid gap`, `Collapse expanded`, `Tree store`, `NavLink` button default) | TODO | ติดตาม changelog เมื่ออัปเกรดเป็น beta/stable และห้าม bump เวอร์ชันโดยไม่ได้รับอนุมัติ |
| ยังไม่ได้ระบุแหล่ง Design และผู้ตรวจรับ (`Owner`) | TODO | เติมข้อมูลในหมวด 3 และหมวด 6 ก่อนเริ่มงาน `design-token-sync`, `component-inventory` หรือ `design-to-code` |
| ยังไม่มีการตรวจหน้าจอจริงผ่าน Browser MCP และการตรวจรับโดยคน (`HUMAN_ACCEPTED`) | TODO | รัน Browser MCP (Playwright MCP / Chrome DevTools MCP) ตรวจทุกโหมดของ `AppConfig` และ `AppShell` แล้วบันทึกผลแยก |
| `apps/showcase` ยังไม่มี automated E2E test suite (มีเฉพาะ Vitest unit test ใน `packages/theme`) | TODO | ยืนยันว่าทีมต้องการเพิ่ม Playwright E2E หรือใช้เฉพาะ Vitest + `pnpm lint` + `pnpm build` |

### การนำทางเอกสาร Context

- [แผนงานโครงการ](project-plan.md): แผนส่งมอบและสถานะหน้าจอ
- [ดัชนี Session Log](session-log/README.md): ประวัติการทำงานที่ได้รับอนุมัติ
- [ดัชนี Progress Log](progress-log/README.md): ประวัติความคืบหน้าที่ได้รับอนุมัติ

ไฟล์บันทึกรายสัปดาห์ใช้รูปแบบ `session-YYYY-Www.md` และ `progress-YYYY-Www.md` ตาม ISO week-year (เริ่มต้นวันจันทร์) และต้องขออนุมัติจากผู้ใช้ก่อนสร้างหรืออัปเดตทุกครั้ง
