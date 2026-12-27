# กติกา UI ของโครงการ (Project UI Rules)

มาตรฐานเริ่มต้นด้านล่างนี้มีผลใช้งานทันทีในส่วนที่ทีมยังไม่ได้กำหนดกติกาเฉพาะของโครงการ และทีมสามารถปรับแก้ได้โดยตรงโดยไม่ต้องขออนุมัติซ้ำ ข้อมูลที่ยังไม่ทราบให้คงไว้เป็น `TODO` และหลักฐานที่ยังไม่ได้ตรวจให้ระบุเป็น `NOT_VERIFIED`

## 1. โครงสร้าง Next.js App Router และ Component

### ข้อตกลงหลักของโครงการ

| หัวข้อ | กติกา | แหล่งอ้างอิง / ขอบเขต |
|---|---|---|
| ขอบเขต Server/Client (RSC เป็นค่าเริ่มต้น) | คง `layout.tsx`, `page.tsx` และส่วนที่ไม่มี interaction เป็น React Server Components โดยค่าเริ่มต้น ใส่ `'use client'` เฉพาะ interactive leaf components หรือ layout/provider ที่จำเป็นต้องใช้ client state ห้ามเพิ่ม `'use client'` ใน Root `apps/showcase/app/layout.tsx` หรือ `packages/theme/src/server.ts` | มาตรฐาน Next.js App Router + โครงสร้างปัจจุบันของโครงการ |
| API Route Handlers และ Server Actions | ใช้ App Router Route Handlers (`app/api/*/route.ts`) และหากมีการเพิ่ม Server Actions ให้วาง `'use server'` ในไฟล์ `*.actions.ts` พร้อมตรวจสอบข้อมูลด้วย schema validation ทั้งฝั่ง client และ server เมื่อมี schema library | มาตรฐานเริ่มต้นของ skill (`apps/showcase/app/api/upload/route.ts`) |
| ความเข้มงวดของ TypeScript | เขียนโค้ด UI และ domain ทั้งหมดเป็น TypeScript (`.tsx`/`.ts`) ภายใต้ `"strict": true` หลีกเลี่ยง `any` และประกาศ props/model อย่างชัดเจน | `apps/showcase/tsconfig.json`, `packages/theme/tsconfig.json` |
| การแยก Business Logic | แยกการเรียก API, data fetching, transformation และ domain validation ไว้ใน `services/` หรือ `lib/` โดยให้ UI components เน้นการแสดงผลและ interaction wiring | มาตรฐานเริ่มต้นของ skill |
| สถาปัตยกรรมโฟลเดอร์ | คงโครงสร้าง monorepo ปัจจุบัน (`packages/theme/src/*` และ `apps/showcase/{app,demo,types,public}`) สำหรับโมดูล/แอปใหม่ในอนาคตที่ยังไม่มีโครงสร้าง ให้ใช้ **Enterprise Structure** (`src/app/<feature>/` + `src/resources/<feature>/` + `src/resources/shared/`) เป็นค่าเริ่มต้น หรือเลือก **Global Standard Structure** (`src/app/` + `src/components/` + `src/lib/` + `src/hooks/`) สำหรับแอปขนาดเล็กถึงกลาง | คงโครงสร้างเดิมเป็นหลัก; มาตรฐานเริ่มต้นสำหรับส่วนใหม่ |

### การนำ Layout กลับมาใช้และการแยกไฟล์

อ่านลำดับ layout และผลประเมินความพร้อมแยกส่วนใน [บริบท UI ของโครงการ](project-ui-context.md) ก่อนสร้างหรือแก้ไขหน้าจอ ใช้ Root และ Route Group layouts ที่มีอยู่ (`(main)/layout.tsx`, `(full-page)/layout.tsx`) ซ้ำเสมอ และหากต้องแก้ shared layout ใน `packages/theme/src/layout/` ให้รอการตรวจรับจากคนก่อนพัฒนาเนื้อหาหน้าจอที่พึ่งพาส่วนนั้น

**โครงสร้างอ้างอิงสำหรับ feature/แอปใหม่ (Enterprise Structure — Default เมื่อยังไม่มีโครงสร้างเดิม):**

| โฟลเดอร์ / ชั้น | ความรับผิดชอบ | ทิศทางการอ้างอิงและกฎการ reuse |
|---|---|---|
| `src/app/<feature>/` | เส้นทาง App Router (`page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`) และ co-located client UI เฉพาะหน้า (`*-form.tsx`, `*-save.tsx`, `*-view.tsx`) | import จาก `src/resources/<feature>/` และ `src/resources/shared/` ได้ โดยคง route file ให้บาง |
| `src/resources/<feature>/` | `assets/`, `contexts/`, `components/`, `hooks/`, `layouts/`, `lib/`, `models/` (`*.model.ts`, `*.dto.ts`, `*.schema.ts`), `services/` (`*.service.ts`, `*.actions.ts`), `tests/` | เป็นเจ้าของ domain และ UI ของ feature นั้น ห้าม import ข้ามระหว่าง sibling features โดยตรง |
| `src/resources/shared/` | `components/`, `hooks/`, `layouts/`, `lib/`, `models/`, `services/` ที่ใช้ร่วมหลาย feature | ยกระดับขึ้น `shared/` ตาม **Rule of Three** (ใช้ซ้ำ 2–3+ features หรือเป็น shared layout); `shared/` ห้าม import จาก feature modules |

*ทางเลือกสำหรับแอปขนาดเล็ก-กลาง (Global Standard Structure):* `src/app/`, `src/components/`, `src/hooks/`, `src/lib/`, `src/types/`, `src/services/` — สำหรับงานใน `theme-benthic-monorepo` ให้คงโครงสร้าง monorepo ปัจจุบัน (`packages/theme/src/` และ `apps/showcase/`) เป็นหลัก

ตัวอย่างรูปแบบ App Router page (ตัวอย่างประกอบแนวคิด ให้ปรับตาม route และ provider จริง):

```tsx
// ตัวอย่าง: apps/showcase/app/(main)/example/page.tsx (Server Component)
import { ExamplePanel } from './example-panel';

export default async function ExamplePage() {
  return <ExamplePanel initialItems={[]} />;
}
```

## 2. กติกาการตั้งชื่อ (Naming Conventions)

คงรูปแบบตารางหนึ่งหมวดหมู่ต่อหนึ่งแถว และคงรูปแบบการตั้งชื่อเดิมที่มีอยู่แล้วในโค้ดเบส (`AppTopbar.tsx`, `AppConfig.tsx` ใน `packages/theme/src/layout/` และ `BlockViewer.tsx`, `*Service.tsx` ใน `apps/showcase/demo/`)

| รายการ | กติกาการตั้งชื่อ | ตัวอย่าง |
|---|---|---|
| ไฟล์เส้นทาง App Router | ชื่อสงวนตัวพิมพ์เล็กของ Next.js | `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `route.ts` |
| Route groups / dynamic / parallel | `(group)`, `[param]`, `[...slug]`, `@slot` | `apps/showcase/app/(main)/uikit/charts/page.tsx` |
| ไฟล์ Component ใหม่ | `kebab-case.tsx` (ค่าเริ่มต้น; export `PascalCase`) หรือคง `PascalCase.tsx` ในโฟลเดอร์เดิมที่ใช้อยู่แล้ว (`packages/theme/src/layout/`) | `item-card.tsx` → `export function ItemCard` หรือ `AppTopbar.tsx` |
| UI Component เฉพาะหน้าจอ | `kebab-case` ต่อท้ายบทบาท (`-form`, `-save`, `-view`, `-panel`, `-dialog`) | `items-panel.tsx`, `product-edit-modal.tsx` |
| Validation schema | `*.schema.ts` | `product.schema.ts` |
| Server Actions | `*.actions.ts` (ใส่ `'use server'` บนสุดของไฟล์) | `product.actions.ts` |
| Service / API client | `*.service.ts` (คง `*Service.tsx` เดิมใน `apps/showcase/demo/service/`) | `product.service.ts` |
| Domain model / DTO | `*.model.ts`, `*.dto.ts`, `*.d.ts` | `product.model.ts`, `apps/showcase/types/demo.d.ts` |
| Custom React hook | `use-*.ts` (export `usePascalCase`) | `use-table-filter.ts` → `useTableFilter` |
| Storybook story | `*.stories.tsx` เมื่อมีการติดตั้ง Storybook | `app-topbar.stories.tsx` |
| CSS Module / Stylesheet | `*.module.css`, `theme.css`, `tailwind.css`, `globals.css` | `packages/theme/src/styles/theme.css` |
| CSS custom property (token) | `--benthic-<category>-<name>` ร่วมกับตัวแปร `--mantine-*` | `--benthic-topbar-bg`, `--mantine-primary-color-filled` |

## 3. การเลือกใช้ UI Component, Storybook และ Accessibility

ยึดลำดับความสำคัญ 4 ขั้นตอนในการเลือก component (ห้ามติดตั้ง UI library ใหม่ที่ไม่ได้รับอนุมัติ):

1. **Storybook (ลำดับสูงสุดเมื่อมีหลักฐาน):** ปัจจุบันยังไม่พบ `.storybook/` หรือ `*.stories.tsx` ใน repository (`TODO` หากทีมเพิ่มในอนาคต)
2. **Components ของโครงการและแพ็กเกจธีม (`@nattawut-su/theme-benthic`):** ใช้ Layout Shell (`Layout`, `AppTopbar`, `AppSidebar`, `AppConfig`, `AppSpotlight`, `AppFooter`), `BenthicProvider` (Showcase นำเข้าจาก `@nattawut-su/theme-benthic/next`) และ `BenthicColorSchemeScript` (`@nattawut-su/theme-benthic/server`) เป็นลำดับแรก
3. **UI Library ที่ติดตั้งจริงใน `package.json` (Mantine v10 ขั้นต่ำ `^10.0.0-alpha.1` — import โดยตรงจาก `@mantine/*`):**
   - Core UI: `@mantine/core` — คำนึงถึง API ของ Mantine v10 เช่น `Grid gap` (แทน `gutter`), `Collapse expanded` (แทน `in`), `Tree store` (แทน `tree`), `NavLink` ที่ไม่มี `href` เรนเดอร์เป็น `<button>`
   - Notifications / Modals / Spotlight / Hooks: import โดยตรงจาก `@mantine/notifications` (`notifications.show`), `@mantine/modals` (`modals.openConfirmModal`), `@mantine/spotlight` (`spotlight.open`), และ `@mantine/hooks` (optional ในแอป)
   - Data Tables & Charts: `@mantine/data-grid` (optional บน TanStack Table v9, ต้องโหลด `@mantine/data-grid/styles.layer.css` ในแอป), Mantine `Table` จาก `@mantine/core` และ `@mantine/charts` (optional บน `recharts ^3.11.3`, ต้องโหลด `@mantine/charts/styles.layer.css` ในแอป) — ห้ามวาดกราฟข้อมูลจำลองด้วย static SVG
   - Forms & Validation: ใช้ Mantine input props (`error`, `required`); form/validation library เพิ่มเติม (เช่น `@mantine/form` หรือ `react-hook-form` + `zod`): `TODO` (ยังไม่ได้ติดตั้ง)
4. **Semantic HTML + ARIA primitives:** เมื่อขั้นที่ 1–3 ไม่รองรับ ให้สร้าง component ที่พิมพ์ชนิดชัดเจนด้วย semantic HTML (`<button>`, `<a href>`, `<input>`, `<label>`, `<nav>`, `<main>`) พร้อม ARIA attributes

- **Routing ใน `packages/theme`** ใช้ `RoutingLink` และ `useRouting()` สำหรับลิงก์ภายในและการเปลี่ยนหน้า เก็บ `next/link` และ `next/navigation` ไว้ใน `src/adapters/next/` เท่านั้นสำหรับโค้ด runtime ให้แอปที่ใช้ React Router ส่ง adapter เข้ามาเอง โดยส่งต่อ ref, target, replace และ onClick ให้ครบ
- **Next.js primitives ใน `apps/showcase`** ใช้ `next/link` (`<Link>` หรือ Mantine `component={Link}`) สำหรับลิงก์ภายในแอป และพิจารณา `next/image` เมื่อเหมาะสม
- **Accessibility:** ห้ามใช้ `<div onClick>` หรือ `<span onClick>` แทน `<button>`/`<Link>`, ต้องมี `label` หรือ `aria-label` บน input และปุ่ม icon-only ทุกปุ่ม (เช่น `ActionIcon` ต้องมี `aria-label`), และรักษา focus visibility สำหรับการใช้งานผ่านคีย์บอร์ด

## 4. กลยุทธ์ Styling, Design Tokens และ Icons / Assets

### การแบ่งความรับผิดชอบด้าน Styling

- **ภายใน `packages/theme` (`@nattawut-su/theme-benthic`):** ใช้ **Mantine Style Props + standard CSS** (`packages/theme/src/styles/theme.css`) เท่านั้น ห้ามใช้ Tailwind utility classes ใน source ของ `packages/theme` เพื่อให้โปรเจกต์ปลายทางที่ไม่ได้ลง Tailwind CSS ใช้งานได้โดยไม่ต้องตั้งค่า `@source`
- **ภายใน `apps/showcase` (Hybrid Tailwind CSS v4 + Mantine v10):** ใช้ Mantine components และ style props เป็นหลัก ร่วมกับ Tailwind CSS v4 utilities สำหรับจัดวาง layout/spacing เฉพาะหน้า โดยต้องรักษาคำประกาศลำดับ cascade layer (`@layer theme, base, mantine, components, utilities;`) ใน `apps/showcase/app/globals.css`
- หลีกเลี่ยงการ hardcode ค่าสี hex/RGB นอกไฟล์ token (`packages/theme/src/styles/theme.css` และ `packages/theme/src/theme/presets.ts`)

### กลยุทธ์ Design System และบทบาท Stylesheet

| Stylesheet role | Path สัมพัทธ์จาก repository | Workspace / Package เจ้าของ | ลำดับการโหลด / หลักฐาน |
|---|---|---|---|
| CSS token declarations | `packages/theme/src/styles/theme.css` (ส่งออกเป็น `dist/styles.css`) และ `packages/theme/src/theme/presets.ts` (10-shade OKLCH tuple) | `packages/theme` (`@nattawut-su/theme-benthic`) | โหลดผ่าน `@import '@nattawut-su/theme-benthic/styles.css';` ใน `apps/showcase/app/globals.css` หลัง `@layer theme, base, mantine, components, utilities;` และ `@import 'tailwindcss';` |
| UI library / theme overrides | `packages/theme/src/styles/theme.css` (`@layer mantine`), `packages/theme/src/styles/tailwind.css` (`dist/tailwind.css`), และ `apps/showcase/app/globals.css` | `packages/theme` และ `apps/showcase` | `styles.css` นำเข้า `@mantine/{core,notifications,spotlight}/styles.layer.css` เข้า `@layer mantine` ส่วน `apps/showcase/app/globals.css` นำเข้า `@mantine/charts/styles.layer.css` และ `@mantine/data-grid/styles.layer.css` เพิ่มเติมแล้วต่อด้วย `tailwind.css` (`@custom-variant dark` + `@theme inline`) |

### แหล่ง Icon และ Custom Assets ของโครงการ

| บทบาท / ลำดับความสำคัญ | แหล่ง Icon / Asset | แหล่งที่มาใน Design ทั่วไป | สัญญาการใช้งานในโค้ด / Fallback | หลักฐานการโหลดในโครงการ |
|---|---|---|---|---|
| Primary icon library | `lucide-react` (`^1.91.0`) | Component library icons หรือ named icon frames | import เฉพาะ icon ที่ใช้จาก `lucide-react` และใส่ `aria-label` บนปุ่ม icon-only ทุกตัว | `packages/theme/package.json`, `apps/showcase/package.json`, `apps/showcase/app/(main)/utilities/icons/page.tsx` |
| Secondary / optional icon library | `NOT_LOADED` (`TODO` หากทีมกำหนดเพิ่ม) | ชุด icon เสริมเมื่อได้รับอนุมัติ | ยังไม่มีชุด icon รองใน `package.json` | ตรวจจาก `scan-nextjs-project` ไม่พบ icon library อื่น |
| Custom assets | ภาพตัวอย่างและโลโก้ใน `apps/showcase/public/` | Brand/Logo, ภาพประกอบ, รูปสินค้า/avatar | ใช้ไฟล์ท้องถิ่นใน `apps/showcase/public/demo/` และ `apps/showcase/public/layout/` ก่อน; หากเพิ่ม `.svg` ต้องสะอาด (ห้ามมี `<script>`, `on*`, `javascript:`); หากยังไม่มีไฟล์จริงให้รายงาน `ASSET_REQUIRED` | `apps/showcase/public/demo/`, `apps/showcase/public/layout/`, `apps/showcase/app/favicon.ico` |

## 5. การแปลง Design เป็นโค้ด (Design → Code Translation)

แปลงโครงสร้างดีไซน์เป็น Mantine v10 layout primitives (`Stack`, `Group`, `Grid`, `SimpleGrid`, `Card`, `Paper`) ร่วมกับ Tailwind CSS v4 utilities (ใน `apps/showcase`):

| รูปแบบดีไซน์ | การ map ในโครงการ (`Mantine v10` + `Tailwind CSS v4`) |
|---|---|
| Horizontal / Vertical Auto Layout | `<Group>` / `<Stack>` (Mantine) หรือ `flex flex-row` / `flex flex-col` (Tailwind ในแอป) |
| Wrap | `<Group wrap="wrap">` หรือ `flex-wrap` โดยคงลำดับ DOM ให้ตรงกับลำดับอ่านและ Tab order |
| Alignment & Distribution | `justify="space-between"` / `align="center"` บน `Group`/`Stack` หรือ `justify-*` / `items-*` |
| Gap & Padding | ใช้ spacing scale ของ Mantine (`gap="sm"|"md"|"lg"`, `p="md"|"lg"`) หรือ Tailwind `gap-*`/`p-*` ตาม token |
| Fill / Hug / Min-Max | `style={{ flex: 1 }}`, `w="100%"`, `maw={...}`, `flex-1`, `min-w-0` เพื่อกัน flex overflow บนหน้าจอแคบ |
| Responsive Grid | `<Grid gap="md"><Grid.Col span={{ base: 12, sm: 6, xl: 3 }}>` หรือ `<SimpleGrid cols={{ base: 1, sm: 2, lg: 3 }} spacing="md">` |
| Typography & Truncation | ใช้ `<Title order={...}>`, `<Text size="..." c="dimmed" truncate>` หรือ `lineClamp` พร้อมข้อความเต็มเมื่อจำเป็นต่อการเข้าถึง |
| Surfaces, Borders & Radius | ใช้ `Card`/`Paper` และตัวแปร `--mantine-*` / `--benthic-*` (เช่น `var(--benthic-topbar-bg)`) แทนค่าสี hardcode |
| Interactive Overlays & States | ใช้ Mantine `Modal`, `Drawer`, `Menu`, `Popover`, `Tooltip`, `modals.openConfirmModal`, `notifications.show` พร้อมสถานะ `disabled`/`loading`/`error` จริง |

ตัวอย่าง Responsive Grid ตามระบบ Styling ของโครงการ:

```tsx
<Grid gap="md">
  <Grid.Col span={{ base: 12, sm: 6, xl: 3 }}>
    <Card padding="lg" radius="md">...</Card>
  </Grid.Col>
</Grid>
```

## 6. เกณฑ์ความคลาดเคลื่อน (Tolerance)

เปรียบเทียบที่ viewport และ UI state เดียวกัน ยึดค่าเริ่มต้นนี้เว้นแต่โครงการกำหนดเป็นอย่างอื่น:

- ระยะห่าง (spacing) และขนาด (size) คลาดเคลื่อนได้ไม่เกิน ±2 px เมื่อเลือก token ที่ใกล้เคียงที่สุด
- สีต้องตรงกับ token ที่ยืนยันแล้ว (`--mantine-*` / `--benthic-*`) หากไม่มี token ตรงกันให้ขอการตัดสินใจก่อน
- ฟอนต์และน้ำหนัก (font family / weight) ต้องตรงกัน ใช้ size token ที่ใกล้ที่สุดและขอการตัดสินใจหากการตัดบรรทัดเปลี่ยนชัดเจน

## 7. เมื่อดีไซน์ขัดกับกติกา (When Design Conflicts with Rules)

1. ใช้กติกาของโครงการหรือมาตรฐานเริ่มต้นร่วมกับ token ที่ใกล้ที่สุดหากผลลัพธ์อยู่ในช่วง tolerance
2. บันทึกข้อยกเว้นที่ได้รับอนุมัติไว้ใน `ai-contexts/knowledge/known-deviations.md` เมื่ออยู่ในขอบเขตงานเขียนที่ได้รับอนุญาต (ระบุ design reference, path, จุดต่าง และเหตุผล)
3. หากมีความขัดแย้งระดับ layout, component contract หรือพฤติกรรม ให้ยกระดับเป็นประเด็น `TODO` สำหรับผู้รับผิดชอบและพักเฉพาะส่วนที่กระทบจนกว่าจะได้รับคำยืนยัน

## 8. ข้อห้าม (Forbidden)

- ห้ามเพิ่ม `'use client'` ใน Root `apps/showcase/app/layout.tsx` หรือใน `packages/theme/src/server.ts`
- ห้ามใช้ Tailwind utility classes ภายใน `packages/theme/src/` (ต้องคง Mantine Style Props + CSS เพื่อไม่บังคับ `@source` กับผู้บริโภคแพ็กเกจ)
- ห้ามวางโค้ดดิบจากเครื่องมือดีไซน์โดยไม่ปรับเข้ากับ Mantine v10/tokens หรือ hardcode ค่าสีนอกไฟล์ token ที่กำหนด
- ห้ามเปลี่ยนแปลง API Route Handlers (`/api/upload`), Server Actions, route parameters, validation, auth หรือ business logic เพียงเพื่อความสวยงาม
- ห้ามติดตั้ง UI library ใหม่ หรือแก้ `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `apps/showcase/next.config.ts`, `packages/theme/tsup.config.ts` โดยไม่ได้รับอนุมัติอย่างชัดเจน
- ห้ามอ่าน commit หรือเปิดเผยข้อมูลความลับจาก `.env*`, `.npmrc`, `.yarnrc*` หรือไฟล์ credential
- ห้ามใช้ `dangerouslySetInnerHTML` กับข้อมูลที่ไม่ผ่านการ sanitize หรือฝัง inline `<svg>` ที่มี `<script>`, `on*` event handlers หรือ `javascript:` URI
- ห้ามนำโค้ด กติกา หรือเครื่องมือของ framework stack อื่นที่ไม่ใช่ Next.js/React เข้ามาปะปนใน repository นี้
