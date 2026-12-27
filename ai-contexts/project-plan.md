# แผนงานโครงการ

## ระยะงานและเป้าหมายสำคัญ

- ระยะเริ่มต้น (Scaffold & Theme Library v0.1.0): สร้าง monorepo `theme-benthic-monorepo` (`@nattawut-su/theme-benthic` บน Mantine v10 alpha + `@nattawut-su/showcase` ครบทุกหน้า + Vitest + Docker standalone)
- แยก routing ของ Next.js ไปที่ `@nattawut-su/theme-benthic/next` แล้ว แอป React + Vite ใช้แพ็กเกจหลักและส่ง router ผ่าน Provider ได้
- ใช้ `@mantine/data-grid` (official Mantine v10 + TanStack Table v9) โดยตรงใน `@nattawut-su/showcase` สำหรับหน้า `/uikit/data-grid` และ `/pages/crud` และคง `/uikit/table` เป็น Basic Mantine `Table` (ถอด custom `DataGrid` และ `@tanstack/react-table` ออกจาก `@nattawut-su/theme-benthic`)
- ระยะถัดไป (Design Sync / Human Review / Production Hardening): `TODO` (รอยืนยันเป้าหมาย แหล่งดีไซน์ และกำหนดการจากทีม)

## สถานะหน้าจอปัจจุบัน

| หน้าจอ | ลิงก์ Design | ลำดับความสำคัญ | สถานะ | งานที่ต้องพร้อมก่อน | ผู้รับผิดชอบ |
|---|---|---|---|---|---|
| Shared Layout Shell (`Layout`, `AppTopbar`, `AppSidebar`, `AppConfig`, `AppSpotlight`) | TODO | TODO | `NOT_VERIFIED` (รอ Browser MCP และ `HUMAN_ACCEPTED`) | ยืนยันแหล่ง Design และ Owner | TODO |
| Dashboard (`apps/showcase/app/(main)/page.tsx`) | TODO | TODO | `NOT_VERIFIED` (build ผ่าน; รอ Browser MCP และ `HUMAN_ACCEPTED`) | Shared Layout Shell | TODO |
| UIKit Showcase 17 หน้า + sub-routes (`apps/showcase/app/(main)/uikit/*` รวม `/uikit/data-grid` บน `@mantine/data-grid` และ `/uikit/table`) | TODO | TODO | `NOT_VERIFIED` (รอ Browser MCP และ `HUMAN_ACCEPTED`) | Shared Layout Shell / `@mantine/data-grid` | TODO |
| Blocks / Icons / Pages / Auth / Landing / Docs (`apps/showcase/app/*` รวม `/pages/crud` บน `@mantine/data-grid`) | TODO | TODO | `NOT_VERIFIED` (รอ Browser MCP และ `HUMAN_ACCEPTED`) | Shared Layout Shell / Full-Page Layout / `@mantine/data-grid` | TODO |

อัปเดตสถานะเมื่อจบงานหรือพักงานในจุดสำคัญ โดยรวมการแก้ tracker เฉพาะจุดไว้ในขอบเขตการเขียนของหน้าจอที่ผ่านการ review หากยังรออนุมัติหรือเป็นงานอ่านอย่างเดียว ให้ส่งต่องานในแชตโดยไม่เขียนไฟล์ คงค่าที่ยังไม่ทราบและข้อมูลหน้าจออื่นไว้ ตารางเดิมใช้คอลัมน์เดิมได้ และเพิ่มข้อมูลต่อไปนี้เป็นคอลัมน์หรือบันทึกแยกรายหน้าจอที่มีลิงก์ถึงกันตามจำเป็น

| หน้าจอ | ขั้นตอนการพัฒนา | สถานะและหลักฐานการตรวจรับโดยคน | ผลตรวจ / NOT_VERIFIED | อุปสรรค / ขั้นตอนถัดไป | แหล่งข้อมูล / หลักฐาน |
|---|---|---|---|---|---|
| Shared Layout และ `@nattawut-su/theme-benthic` | รองรับ React และ Next.js ผ่าน `/next` และขยาย `Menu Type` เป็น 6 โหมด (`static`/`overlay`/`slim`/`slim-plus`/`horizontal`/`inline`) | ผู้ใช้ทดสอบผ่าน dev server แล้ว (`Browser MCP` formal check ยัง `NOT_VERIFIED`) | `pnpm test` ผ่าน 17/17 เคส (4 ไฟล์), `pnpm lint` และ `pnpm build:theme` ผ่าน | รอตรวจด้วย Browser MCP ตามเกณฑ์ของทีม | `packages/theme/src/__tests__/`, [คู่มือแพ็กเกจ](../packages/theme/README.md) |
| React + Vite | ทดสอบไฟล์ .tgz ในแอปชั่วคราวนอก workspace ที่ไม่มี Next.js | `NOT_VERIFIED` (รอการตรวจรับโดยคน) | TypeScript, Vite dev และ production build ผ่านก่อนรอบปรับแพ็กเกจ (ผลทดสอบล่าสุดยัง `NOT_VERIFIED`) | ยังไม่มีชุด E2E ถาวรใน repo | [ตัวอย่าง React + Vite](../packages/theme/README.md) |
| `@nattawut-su/showcase` | ใช้ Provider จาก `/next`, ใช้ `@mantine/data-grid` โดยตรงใน `/uikit/data-grid` และ `/pages/crud`, คง `/uikit/table` เป็น Basic Mantine `Table` | ผู้ใช้ทดสอบ runtime บน Docker ผ่านแล้ว (`Browser MCP` formal check ยัง `NOT_VERIFIED`) | Next.js build สร้าง static pages ครบ 36/36, `pnpm lint` ผ่าน 0 errors, Docker พอร์ต 3000 ตอบ HTTP 200 (`/`, `/uikit/data-grid`, `/pages/crud`) | การตรวจ Browser MCP ครบทุกหน้ายัง `NOT_VERIFIED` | `apps/showcase/app/`, `Dockerfile` |

ในการตรวจผ่าน Edge รอบย้ายแพ็กเกจ ทั้งสองแอปเปลี่ยนหน้าด้วยเมนูและ Spotlight ได้ ใช้ Back/Forward ได้ และแสดงเมนูมือถือที่ความกว้าง 390 px ทดสอบเมนูทั้งสามโหมดและการจำค่า Dark, Reef Teal และ Mini Rail หลังรีเฟรชแล้ว การตรวจผ่าน Browser MCP ตามเกณฑ์ทีมและการตรวจครบทั้งหกสียังเป็น `NOT_VERIFIED`

บันทึกผลจริง ขอบเขตที่ได้รับการตรวจรับ และขั้นตอนที่ทำต่อได้ การมีแถวข้อมูลไม่ใช่สิทธิ์ให้เขียนไฟล์หรือหลักฐานว่า source/context ยังไม่เปลี่ยน ผู้ที่รับช่วงต่อใน session ถัดไปต้องตรวจหลักฐานปัจจุบันที่เกี่ยวข้อง เก็บประวัติโดยละเอียดใน logs ที่ได้รับอนุมัติแยกต่างหาก

## ลำดับงานและ Dependencies

ประเมินความพร้อมแยกส่วนทั้งโครงการใหม่และ application เดิม ใช้งานที่มีอยู่ เชื่อมส่วนที่ยังไม่ครบ และสร้างเฉพาะส่วนจำเป็นที่ขาด เตรียม shared layout (`packages/theme/src/layout/`) ก่อนเนื้อหาหน้าจอที่พึ่งพา แล้วจึงพัฒนาส่วนประกอบที่แบ่งหน้าที่ชัดเจนบน layout ที่ได้รับการตรวจรับ บันทึก dependencies และขอบเขตไฟล์ในแผนที่อนุมัติ ห้ามสร้างโครงสร้างใหม่ทั้งหมดเพียงเพราะขาด sidebar หรือ fragment บางส่วน

## เกณฑ์จบงาน (Definition of Done)

เกณฑ์เริ่มต้นที่ทีมปรับได้: Build (`pnpm build`), Unit Tests (`pnpm test`), Lint (`pnpm lint`), การตรวจภาพหน้าจอผ่าน Browser MCP, Responsive, A11y และการทำงานจริง ใช้ `NOT_VERIFIED` เมื่อยังไม่มีหลักฐานการตรวจ

คนเป็นผู้ตรวจรับ layout และหน้าจอ แยก `READY_FOR_HUMAN_REVIEW`, `CHANGES_REQUESTED` และ `HUMAN_ACCEPTED` ออกจากสถานะการพัฒนาและผลตรวจทางเทคนิค บันทึกผู้ตรวจรับและขอบเขตเฉพาะเมื่อมีข้อมูลยืนยัน การ Build ผ่านหรือ Agent review ไม่ทำให้เป็น `HUMAN_ACCEPTED` หากต้องแก้ shared layout ให้รอคนตรวจรับก่อนพัฒนาเนื้อหาหน้าจอที่พึ่งพาส่วนนั้น และส่งหน้าจอที่ประกอบแล้วให้คนตรวจรับอีกครั้ง

## ดัชนีการตัดสินใจ

- ยังไม่ได้นำเข้าเอกสารการตัดสินใจที่อนุมัติอย่างเป็นทางการ `TODO`: เพิ่มลิงก์เมื่อมีหลักฐานยืนยัน

## ประเด็นที่รอคำตอบ

- `TODO`: ยืนยันแหล่ง Design หลัก (Figma / Stitch / อื่นๆ) และผู้มีอำนาจตัดสินใจเมื่อดีไซน์ขัดแย้งกัน
- `TODO`: ยืนยันขอบเขตงานพัฒนาโค้ดที่อนุญาตให้ AI ทำและผู้อนุมัติสำหรับ shared layout / theme tokens
- `TODO`: ยืนยันนโยบายการอัปเกรด Mantine v10 จาก `10.0.0-alpha.1` เมื่อเวอร์ชัน beta/stable ออก

## ความคืบหน้ารายสัปดาห์

ดู [ดัชนีความคืบหน้า](progress-log/README.md) และเก็บประวัติรายสัปดาห์โดยละเอียดไว้ใน logs แทนไฟล์นี้ การสร้างหรือแก้ log ต้องได้รับอนุมัติอย่างชัดเจนแยกต่างหาก
