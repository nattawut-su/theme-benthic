# ดัชนีองค์ความรู้โครงการ

| เอกสาร | สถานะ | ผู้รับผิดชอบ / แหล่งข้อมูล |
|---|---|---|
| `design-tokens.md` | `NOT_INVENTORIED` | `design-token-sync` (`TODO`: ยืนยันแหล่ง Design) |
| `component-map.md` | `NOT_INVENTORIED` | `component-inventory` |
| `icon-map.md` | `NOT_INVENTORIED` | `TODO` (ปัจจุบันใช้ `lucide-react`) |
| `known-deviations.md` | `NOT_INVENTORIED` | `TODO` (บันทึกเมื่อมีข้อยกเว้นดีไซน์ที่อนุมัติแล้ว) |

เอกสาร mapping เหล่านี้สร้างโดย skill ที่รับผิดชอบ ห้ามแต่งขึ้นระหว่าง bootstrap สถานะ `NOT_INVENTORIED` หมายถึงยังไม่ได้สำรวจ ไม่ได้ยืนยันว่าไม่มีข้อมูล

ดู[คู่มือแพ็กเกจ](../../packages/theme/README.md) สำหรับ `BenthicProvider`, `BenthicRouter` และตัวอย่าง React + Vite ส่วน Next.js App Router ใช้ Provider จาก `@nattawut-su/theme-benthic/next`

ระหว่างที่ยังไม่มี `component-map.md` ให้ยึดลำดับการเลือก component ใน [กติกา UI ของโครงการ](../project-ui-rules.md) โดยเริ่มจาก component และ Layout Shell ใน `@nattawut-su/theme-benthic` ร่วมกับ Mantine v10 (`@mantine/*` เวอร์ชัน `10.0.0-alpha.1`) ที่ตรวจพบจริงในโครงการ
