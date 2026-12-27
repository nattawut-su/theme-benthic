# ดัชนีบันทึก Session (Session Log Index)

ไฟล์บันทึกรายสัปดาห์ใช้รูปแบบ `session-YYYY-Www.md` ตาม ISO week-year (เริ่มต้นวันจันทร์) ให้เพิ่มลิงก์เฉพาะเมื่อสร้างไฟล์บันทึกที่ได้รับอนุมัติอย่างชัดเจนแล้วเท่านั้น

| สัปดาห์ ISO | ไฟล์บันทึก | หัวข้อหลัก |
|---|---|---|
| `2026-W52` | [session-2026-W52.md](session-2026-W52.md) | สร้าง monorepo Benthic (`theme-benthic-monorepo`), จัดเตรียม context (`Initialize`), แยก Mantine v10 เป็น `peerDependencies` (`^10.0.0-alpha.1`), ย้ายจาก custom `DataGrid` ไปใช้ `@mantine/data-grid` โดยตรงใน `apps/showcase`, ติดตั้ง type-aware `eslint-plugin-sonarjs` + กฎ Sonar เพิ่มเติม, ขยาย `AppConfig` เป็น `Menu Type` 6 โหมด (`Static`/`Overlay`/`Slim`/`Slim+`/`Horizontal`/`Inline`), เพิ่ม Backend Persistence (`configStorage`), โหมด Manual Save กับระบบ Theme Lock (`configLocked`), และเพิ่ม JSDoc, `llms.txt`, `CHANGELOG.md` + API Reference, และเปลี่ยนสโคปเป็น `@nattawut-su/*` เวอร์ชัน `0.1.0` พร้อมตั้งค่า GitHub Packages + GitHub Releases CI/CD และเพิ่มความปลอดภัยให้ Library, Showcase และ Docker |

ห้ามสร้างหรืออัปเดตไฟล์บันทึกรายสัปดาห์โดยอัตโนมัติ ต้องขออนุมัติจากผู้ใช้ก่อนทุกครั้งเมื่อจบช่วงงานสำคัญ
