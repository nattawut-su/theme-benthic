# คำแนะนำสำหรับ AI Agent (AI Agent Instructions)

ชื่อ workspace คือ `theme-benthic-monorepo` แพ็กเกจ React คือ `@nattawut-su/theme-benthic` ใช้ร่วมกับ React + Vite และ Next.js ได้ ให้แยกการอ้างอิง Next.js ในโค้ดไลบรารีไว้ในตัวเชื่อม `/next` และใช้ `BenthicProvider` จาก `@nattawut-su/theme-benthic/next` ใน Showcase ดู[คู่มือแพ็กเกจ](packages/theme/README.md)

อ่านเอกสารบริบทตามลำดับก่อนเริ่มงานที่เกี่ยวข้อง:
- [บริบทโครงการ](ai-contexts/project-context.md) สำหรับข้อเท็จจริงทางเทคนิคและขอบเขต monorepo (`apps/showcase` และ `packages/theme`)
- [บริบท UI ของโครงการ](ai-contexts/project-ui-context.md) สำหรับลำดับ App Router layout และขอบเขต Server/Client/Provider
- [กติกา UI ของโครงการ](ai-contexts/project-ui-rules.md) สำหรับมาตรฐานโค้ด, การเลือก component (Mantine v10), CSS Cascade Layers และ design tokens
- [ดัชนีข้อกำหนดและ Business Rules](ai-contexts/documents/INDEX.md) เพื่อค้นหาเอกสารข้อกำหนดเฉพาะ feature ที่กำลังทำ

## กติกาหลัก (Core Rules)

1. ห้ามแต่งข้อเท็จจริงของโครงการ รายละเอียดดีไซน์ แพ็กเกจที่ติดตั้ง หรือ business rules เอง หากไม่ทราบให้ระบุ `TODO` และหากยังไม่ได้ตรวจให้ระบุ `NOT_VERIFIED`
2. ปฏิบัติตามกติกาใน `ai-contexts/project-ui-rules.md` โดยมาตรฐานเริ่มต้นจาก skill มีผลใช้งานทันทีในส่วนที่ทีมยังไม่ได้กำหนดกติกาเฉพาะ และทีมสามารถปรับแก้ภายหลังได้ ทั้งนี้รูปแบบที่พบในโค้ดเดิมเพียงอย่างเดียวไม่ถือเป็นการยกเลิกกติกาที่อนุมัติแล้ว
3. รักษาขอบเขต Server/Client ของ Next.js App Router, contract ของ API Route Handlers (`/api/*`)/Server Actions, route parameters, การตรวจสอบข้อมูล (validation), สิทธิ์การเข้าถึง และ strict TypeScript (`"strict": true`) เว้นแต่ได้รับอนุมัติให้เปลี่ยนแปลง
4. ใช้ `'use client'` เฉพาะกับ interactive leaf components หรือ layout/provider ที่จำเป็นต้องใช้ browser state เท่านั้น และห้ามเพิ่ม `'use client'` ใน Root `apps/showcase/app/layout.tsx` หรือใน `packages/theme/src/server.ts`
5. เคารพ design tokens และลำดับ CSS Cascade Layers ใน `packages/theme/src/styles/theme.css` (`styles.css`) และ `packages/theme/src/styles/tailwind.css` (`tailwind.css`), ลำดับการเลือก component (Storybook หากมี → `@nattawut-su/theme-benthic` / component ของโครงการ → Mantine v10 ที่ติดตั้งจริง → Semantic HTML + ARIA) และโครงสร้าง monorepo เดิมของโครงการ
6. ห้ามติดตั้งแพ็กเกจหรือแก้ไข `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `apps/showcase/next.config.ts`, `packages/theme/tsup.config.ts`, `.env*` หรือ `.npmrc` โดยไม่ได้รับอนุมัติอย่างชัดเจน และห้ามอ่านหรือเปิดเผยข้อมูลความลับ
7. รายงานหลักฐานดีไซน์ที่ขาดหรือข้อขัดแย้งก่อนเริ่มงานพัฒนาที่พึ่งพาดีไซน์นั้น ระหว่างเตรียม context แหล่งดีไซน์ที่ยังไม่ทราบให้คงไว้เป็น `TODO`
8. ขออนุมัติก่อนแก้ไขไฟล์นอกขอบเขตที่ได้รับอนุญาต และห้ามสร้างหรือแก้ไขไฟล์รายสัปดาห์ใน `ai-contexts/session-log/` หรือ `ai-contexts/progress-log/` โดยไม่ได้รับอนุมัติอย่างชัดเจนแยกต่างหาก
9. รายงานเฉพาะผลตรวจที่รันจริง การผ่าน `pnpm test`, `pnpm lint` หรือ `pnpm build` ไม่ใช่การยืนยันผลด้านภาพ การทำงานจริง หรือการตรวจรับโดยคน (`HUMAN_ACCEPTED`)

## ทักษะที่ใช้ร่วมกัน (Skills)

ทีมอาจติดตั้ง skills แบบ global (มักอยู่ที่ `~/.agents/skills/`) ทั้งนี้การมองเห็นและการโหลดขึ้นอยู่กับ AI agent client ที่ใช้งาน สำหรับการจัดเตรียม ตรวจสอบ หรืออัปเดตเอกสาร context ให้ใช้ skill `project-bootstrap` โดยใช้โหมด `Initialize`, `Audit` หรือ `Refresh` ที่ผู้ใช้ระบุทันที และถามเฉพาะเมื่อยังไม่ระบุหรือไม่ชัดเจน

## ลิงก์องค์ความรู้โครงการ

- [บริบทโครงการ](ai-contexts/project-context.md)
- [บริบท UI ของโครงการ](ai-contexts/project-ui-context.md)
- [กติกา UI ของโครงการ](ai-contexts/project-ui-rules.md)
- [แผนงานโครงการ](ai-contexts/project-plan.md)
- [ดัชนีข้อกำหนดและ Business Rules](ai-contexts/documents/INDEX.md)
- [ดัชนีองค์ความรู้ (Tokens / Components / Icons)](ai-contexts/knowledge/README.md)
