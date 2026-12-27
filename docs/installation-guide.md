# คู่มือการติดตั้งและใช้งาน `@nattawut-su/theme-benthic` สำหรับโปรเจกต์ปลายทาง

เอกสารนี้รวบรวมขั้นตอนการติดตั้งและตั้งค่าแพ็กเกจ **`@nattawut-su/theme-benthic`** ในโปรเจกต์ปลายทางอย่างละเอียด ทั้ง **2 วิธี** ได้แก่ การติดตั้งผ่าน **GitHub Packages** และการติดตั้งแบบออฟไลน์จากไฟล์ **`.tgz` (GitHub Releases)**

> แพ็กเกจเป้าหมาย: `@nattawut-su/theme-benthic` (เริ่มต้นที่เวอร์ชัน `0.1.0`)  
> Repository: `https://github.com/nattawut-su/theme-benthic`  
> คู่มือ API ฉบับเต็ม: [`packages/theme/README.md`](../packages/theme/README.md) | คู่มือสำหรับ AI Agent: [`packages/theme/llms.txt`](../packages/theme/llms.txt)

---

## เปรียบเทียบวิธีติดตั้งทั้ง 2 แบบ

| หัวข้อ | วิธีที่ 1: GitHub Packages (แนะนำ) | วิธีที่ 2: ไฟล์ `.tgz` จาก GitHub Releases |
|---|---|---|
| **เหมาะกับ** | โปรเจกต์ที่มีอินเทอร์เน็ต, ทีมที่อัปเดตเวอร์ชันต่อเนื่อง, CI/CD | เครื่อง/เซิร์ฟเวอร์ออฟไลน์, สภาพแวดล้อมที่ไม่ต้องการตั้ง `.npmrc` / PAT |
| **การยืนยันตัวตน** | ต้องใช้ GitHub PAT สิทธิ์ `read:packages` | ไม่ต้องตั้ง `.npmrc` หรือ Token สำหรับการติดตั้งแพ็กเกจธีม |
| **การอัปเดตเวอร์ชัน** | `pnpm update @nattawut-su/theme-benthic` | ดาวน์โหลดไฟล์ `.tgz` ใหม่มาแทนและรัน `pnpm add` ใหม่ |
| **ขนาดใน Git repo** | เบา (เก็บแค่ชื่อและเวอร์ชันใน `package.json`) | ต้องเก็บไฟล์ `.tgz` ในโฟลเดอร์โปรเจกต์ (เช่น `vendor/`) |

---

## 1. ข้อกำหนดเบื้องต้น (Prerequisites)

- **Node.js**: `>= 20.0.0` (แนะนำ Node.js 24)
- **Package Manager**: `pnpm >= 10.0.0` (รองรับ `npm` / `yarn` เช่นกัน)
- **React / React DOM**: `^19.2.0`
- **Next.js**: `>= 15.0.0` *(เฉพาะโปรเจกต์ Next.js App Router ที่ใช้ `@nattawut-su/theme-benthic/next`)*

---

## 2. วิธีที่ 1: ติดตั้งผ่าน GitHub Packages (แนะนำ)

> **สำคัญ:** GitHub Packages npm registry (`https://npm.pkg.github.com`) บังคับให้ยืนยันตัวตนด้วย Token เสมอ

### ขั้นตอน 2.1 — สร้าง GitHub Personal Access Token (PAT)

1. เข้า GitHub → **Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**
2. กด **Generate new token (classic)**
3. ตั้งชื่อ Token, กำหนดวันหมดอายุ และเลือกสิทธิ์ **`read:packages`** *(เพิ่ม `repo` ด้วยหาก repository เป็น Private และจำเป็นตามสิทธิ์ของทีม)*
4. กดสร้างและคัดลอก Token เก็บไว้ *(ห้าม commit token ลง Git เด็ดขาด)*

### ขั้นตอน 2.2 — ตั้งค่า `.npmrc` และ Token (เลือก 1 รูปแบบ)

#### รูปแบบ A: แยก Token ไว้ที่เครื่องผู้ใช้ (แนะนำสำหรับทีม Dev)

ไม่ต้องตั้ง Environment Variable ทุกครั้งที่เปิด Terminal และปลอดภัยจากการเผลอ commit token:

1. สร้างไฟล์ `.npmrc` ที่ **root ของโปรเจกต์ปลายทาง** (commit ขึ้น Git ได้):
   ```ini
   @nattawut-su:registry=https://npm.pkg.github.com
   ```
2. เพิ่ม Token ในไฟล์ `.npmrc` **ระดับผู้ใช้ (User-level)** บนเครื่องของนักพัฒนาแต่ละคน:
   - **Windows**: `C:\Users\<username>\.npmrc`
   - **macOS / Linux**: `~/.npmrc`
   ```ini
   //npm.pkg.github.com/:_authToken=ghp_xxxxxxxxxxxxxxxxxxxx
   ```

#### รูปแบบ B: ใช้ Environment Variable `NODE_AUTH_TOKEN` (เหมาะกับทั้ง Dev และ CI/CD)

1. สร้างไฟล์ `.npmrc` ที่ **root ของโปรเจกต์ปลายทาง** (commit ขึ้น Git ได้):
   ```ini
   @nattawut-su:registry=https://npm.pkg.github.com
   //npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
   ```
2. ตั้งค่า `NODE_AUTH_TOKEN`:
   - **Windows PowerShell (ชั่วคราวเฉพาะ Terminal ปัจจุบัน):**
     ```powershell
     $env:NODE_AUTH_TOKEN = "ghp_xxxxxxxxxxxxxxxxxxxx"
     ```
   - **Windows PowerShell (ถาวรระดับ User — ต้องปิดแล้วเปิด Terminal ใหม่หลังรัน):**
     ```powershell
     [Environment]::SetEnvironmentVariable("NODE_AUTH_TOKEN", "ghp_xxxxxxxxxxxxxxxxxxxx", "User")
     ```
   - **macOS / Linux (เพิ่มใน `~/.zshrc` หรือ `~/.bashrc`):**
     ```bash
     export NODE_AUTH_TOKEN="ghp_xxxxxxxxxxxxxxxxxxxx"
     ```

### ขั้นตอน 2.3 — ติดตั้งแพ็กเกจและ Peer Dependencies

**1) แพ็กเกจหลักและ Required Peer Dependencies (`@mantine/*@^10.0.0-alpha.1`):**

```bash
# pnpm (แนะนำ)
pnpm add @nattawut-su/theme-benthic @mantine/core@^10.0.0-alpha.1 @mantine/notifications@^10.0.0-alpha.1 @mantine/modals@^10.0.0-alpha.1 @mantine/spotlight@^10.0.0-alpha.1

# หรือ npm
npm install @nattawut-su/theme-benthic @mantine/core@^10.0.0-alpha.1 @mantine/notifications@^10.0.0-alpha.1 @mantine/modals@^10.0.0-alpha.1 @mantine/spotlight@^10.0.0-alpha.1
```

**2) PostCSS Plugins (แนะนำสำหรับ Mantine breakpoints และ CSS helpers):**

```bash
pnpm add -D postcss postcss-preset-mantine postcss-simple-vars
```

**3) แพ็กเกจเสริม (Optional — ติดตั้งเฉพาะเมื่อใช้งาน):**

```bash
# Mantine Hooks
pnpm add @mantine/hooks@^10.0.0-alpha.1

# Mantine Charts
pnpm add @mantine/charts@^10.0.0-alpha.1 recharts

# Mantine DataGrid (TanStack Table v9)
pnpm add @mantine/data-grid@^10.0.0-alpha.1 @mantine/hooks@^10.0.0-alpha.1 @tanstack/react-table @tanstack/match-sorter-utils @tanstack/react-virtual
```

---

## 3. วิธีที่ 2: ติดตั้งแบบออฟไลน์จากไฟล์ `.tgz` (GitHub Releases)

เหมาะสำหรับสภาพแวดล้อมที่ไม่ต้องการตั้งค่า GitHub Packages Token หรือใช้งานในเครือข่ายปิด

### ขั้นตอน 3.1 — ดาวน์โหลดไฟล์ `.tgz`

- **จาก GitHub Releases (แนะนำ):**  
  เข้าไปที่ `https://github.com/nattawut-su/theme-benthic/releases` เลือกเวอร์ชันที่ต้องการ (เช่น `v0.1.0`) แล้วดาวน์โหลดไฟล์ `nattawut-su-theme-benthic-0.1.0.tgz`
- **หรือสร้างเองจาก Monorepo ต้นทาง:**
  ```bash
  pnpm pack:theme
  ```
  จะได้ไฟล์ `nattawut-su-theme-benthic-<version>.tgz`

### ขั้นตอน 3.2 — นำไฟล์เข้าโปรเจกต์ปลายทางและติดตั้ง

1. สร้างโฟลเดอร์เก็บไฟล์แพ็กเกจในโปรเจกต์ปลายทาง เช่น `vendor/` และวางไฟล์ไว้ที่:
   ```text
   vendor/nattawut-su-theme-benthic-0.1.0.tgz
   ```
2. ติดตั้งแพ็กเกจจากไฟล์ local พร้อม Required Peer Dependencies:
   ```bash
   # pnpm
   pnpm add ./vendor/nattawut-su-theme-benthic-0.1.0.tgz @mantine/core@^10.0.0-alpha.1 @mantine/notifications@^10.0.0-alpha.1 @mantine/modals@^10.0.0-alpha.1 @mantine/spotlight@^10.0.0-alpha.1

   # หรือ npm
   npm install ./vendor/nattawut-su-theme-benthic-0.1.0.tgz @mantine/core@^10.0.0-alpha.1 @mantine/notifications@^10.0.0-alpha.1 @mantine/modals@^10.0.0-alpha.1 @mantine/spotlight@^10.0.0-alpha.1
   ```
3. ติดตั้ง PostCSS Plugins และ Optional Packages ตามข้อ **2.3** (2 และ 3)

### ขั้นตอน 3.3 — การอัปเดตเวอร์ชันเมื่อใช้ `.tgz`

1. ลบไฟล์ `.tgz` เวอร์ชันเก่าใน `vendor/` และวางไฟล์เวอร์ชันใหม่ (เช่น `vendor/nattawut-su-theme-benthic-0.2.0.tgz`)
2. รันคำสั่งติดตั้งไฟล์ใหม่เพื่ออัปเดต `package.json` และ lockfile:
   ```bash
   pnpm add ./vendor/nattawut-su-theme-benthic-0.2.0.tgz
   ```

---

## 4. การตั้งค่าโค้ดในโปรเจกต์ปลายทาง

> ทั้ง 2 วิธีติดตั้งใช้การตั้งค่าโค้ดเหมือนกันทุกประการ

### กรณี A: Next.js App Router (`>= 15`)

#### 4.1 ตั้งค่า `next.config.ts`

```ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: ['@nattawut-su/theme-benthic'],
  experimental: {
    optimizePackageImports: [
      '@mantine/core',
      '@mantine/hooks',
      '@mantine/notifications',
      '@mantine/modals',
      '@mantine/spotlight',
      '@mantine/charts',
      '@mantine/data-grid',
    ],
  },
};

export default nextConfig;
```

#### 4.2 ตั้งค่า `postcss.config.mjs`

```js
const config = {
  plugins: {
    'postcss-preset-mantine': {},
    'postcss-simple-vars': {
      variables: {
        'mantine-breakpoint-xs': '36em',
        'mantine-breakpoint-sm': '48em',
        'mantine-breakpoint-md': '62em',
        'mantine-breakpoint-lg': '75em',
        'mantine-breakpoint-xl': '88em',
      },
    },
    // คงบรรทัดล่างไว้เฉพาะโปรเจกต์ที่ใช้ Tailwind CSS v4 (หากไม่ใช้ให้ลบบรรทัดนี้ออก)
    '@tailwindcss/postcss': {},
  },
};

export default config;
```

#### 4.3 นำเข้า CSS ใน `app/globals.css`

**แบบใช้ร่วมกับ Tailwind CSS v4 (Hybrid):**

> **สำคัญ:** บรรทัด `@layer ...` ต้องอยู่บรรทัดแรกสุดเสมอเพื่อป้องกัน Tailwind preflight ทับสไตล์ของ Mantine

```css
@layer theme, base, mantine, components, utilities;
@import 'tailwindcss';
@import '@nattawut-su/theme-benthic/styles.css';
/* Optional: เปิดใช้เฉพาะเมื่อติดตั้งแพ็กเกจนั้นๆ */
/* @import '@mantine/charts/styles.layer.css'; */
/* @import '@mantine/data-grid/styles.layer.css'; */
@import '@nattawut-su/theme-benthic/tailwind.css';
```

**แบบไม่ใช้ Tailwind CSS (Standard):**

```css
@import '@nattawut-su/theme-benthic/styles.css';
/* Optional */
/* @import '@mantine/charts/styles.layer.css'; */
/* @import '@mantine/data-grid/styles.layer.css'; */
```

#### 4.4 ตั้งค่า Root Layout (`app/layout.tsx`)

> **ห้าม** เพิ่ม `'use client'` ใน `app/layout.tsx` และ **ห้าม** ครอบ `<MantineProvider>` ซ้ำเอง เพราะ `BenthicProvider` จัดการให้ทั้งหมดแล้ว

```tsx
import type { Metadata } from 'next';
import React from 'react';
import { BenthicColorSchemeScript, mantineHtmlProps } from '@nattawut-su/theme-benthic/server';
import { BenthicProvider } from '@nattawut-su/theme-benthic/next';
import './globals.css';

export const metadata: Metadata = {
  title: 'My App',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" {...mantineHtmlProps}>
      <head>
        <BenthicColorSchemeScript defaultColorScheme="light" />
      </head>
      <body>
        <BenthicProvider>{children}</BenthicProvider>
      </body>
    </html>
  );
}
```

#### 4.5 ใช้งาน `<Layout />` ใน `app/(main)/layout.tsx`

```tsx
import React from 'react';
import { Home, Settings } from 'lucide-react';
import { Layout, type AppMenuItem } from '@nattawut-su/theme-benthic';

const menuModel: AppMenuItem[] = [
  {
    label: 'หน้าหลัก',
    items: [{ label: 'Dashboard', icon: <Home size={16} />, to: '/' }],
  },
  {
    label: 'ระบบ',
    items: [{ label: 'ตั้งค่า', icon: <Settings size={16} />, to: '/settings' }],
  },
];

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <Layout menuModel={menuModel} brandName="MY APP" enableSpotlight>
      {children}
    </Layout>
  );
}
```

---

### กรณี B: React + Vite (SPA)

1. สร้าง `postcss.config.mjs` ตามข้อ **4.2**
2. Import `@nattawut-su/theme-benthic/styles.css` ครั้งเดียวที่ entry หลัก และส่ง `router` ให้ `BenthicProvider` (ตัวอย่างเชื่อมต่อ React Router 7):

```tsx
import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Link, useLocation, useNavigate } from 'react-router';
import { Title } from '@mantine/core';
import { BenthicProvider, Layout, type BenthicLinkProps } from '@nattawut-su/theme-benthic';
import '@nattawut-su/theme-benthic/styles.css';

function RouterLink({ href, ...props }: BenthicLinkProps) {
  return <Link to={href} {...props} />;
}

const menu = [
  {
    label: 'Main',
    items: [
      { label: 'Dashboard', to: '/' },
      { label: 'Settings', to: '/settings' },
    ],
  },
];

function App() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  return (
    <BenthicProvider router={{ pathname, navigate, Link: RouterLink }}>
      <Layout menuModel={menu} brandName="MY APP">
        <Title>{pathname === '/' ? 'Dashboard' : pathname}</Title>
      </Layout>
    </BenthicProvider>
  );
}

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
```

---

## 5. การใช้งานใน CI/CD และ Docker Build (สำหรับวิธีที่ 1: GitHub Packages)

### 5.1 GitHub Actions ในโปรเจกต์ปลายทาง

หากโปรเจกต์ปลายทางใช้ `.npmrc` แบบ `${NODE_AUTH_TOKEN}`:

```yaml
- name: Setup pnpm
  uses: pnpm/action-setup@v5

- name: Setup Node.js
  uses: actions/setup-node@v6
  with:
    node-version: 24
    cache: pnpm

- name: Install dependencies
  run: pnpm install --frozen-lockfile
  env:
    # ใช้ PAT สิทธิ์ read:packages ที่เก็บไว้ใน Repository Secrets
    # หรือใช้ secrets.GITHUB_TOKEN หาก repo อยู่ใต้ owner เดียวกันและอนุญาต Package Access แล้ว
    NODE_AUTH_TOKEN: ${{ secrets.PACKAGES_READ_TOKEN }}
```

> **ทิปสำหรับ Private Package:** หากต้องการให้ repo อื่นภายใต้ GitHub account เดียวกันใช้ `secrets.GITHUB_TOKEN` ดึงแพ็กเกจได้โดยไม่ต้องสร้าง PAT ให้ไปที่หน้า Package `@nattawut-su/theme-benthic` → **Package settings** → **Manage Actions access** → เพิ่ม repo ปลายทางด้วยสิทธิ์ `Read`

### 5.2 Docker Build ด้วย BuildKit Secret (ปลอดภัย — ไม่ทิ้ง Token ใน Image)

**ตัวอย่าง `Dockerfile` ของโปรเจกต์ปลายทาง:**

```dockerfile
# syntax=docker/dockerfile:1
FROM node:24-alpine AS deps
RUN npm install -g pnpm@12.31.0
WORKDIR /app

COPY package.json pnpm-lock.yaml .npmrc ./
RUN --mount=type=secret,id=node_auth_token \
    NODE_AUTH_TOKEN="$(cat /run/secrets/node_auth_token)" \
    pnpm install --frozen-lockfile
```

**คำสั่ง Build:**

```bash
# macOS / Linux
DOCKER_BUILDKIT=1 docker build --secret id=node_auth_token,env=NODE_AUTH_TOKEN -t my-app .
```

```powershell
# Windows PowerShell
$env:DOCKER_BUILDKIT = "1"
docker build --secret id=node_auth_token,env=NODE_AUTH_TOKEN -t my-app .
```

---

## 6. การใช้งานร่วมกับ AI Coding Assistant ในโปรเจกต์ปลายทาง

แพ็กเกจมีไฟล์คู่มือสำหรับ AI (`llms.txt`) ติดตั้งมาใน `node_modules` ด้วย สามารถเพิ่มคำแนะนำสั้นๆ ใน `AGENTS.md`, `CLAUDE.md`, หรือ `.cursorrules` ของโปรเจกต์ปลายทางได้ดังนี้:

```markdown
- อ่านคู่มือธีม, Layout Shell, การ persist config, Theme Lock และ Mantine v10 breaking changes ที่ `node_modules/@nattawut-su/theme-benthic/llms.txt` ก่อนสร้างหรือแก้ไขหน้าจอ
```

---

## 7. การอัปเดตเวอร์ชัน (สำหรับวิธีที่ 1: GitHub Packages)

```bash
# อัปเดตเป็นเวอร์ชันล่าสุดตามช่วง semver ใน package.json
pnpm update @nattawut-su/theme-benthic

# หรือเจาะจงเวอร์ชัน
pnpm add @nattawut-su/theme-benthic@0.2.0
```

---

## 8. การแก้ปัญหาที่พบบ่อย (Troubleshooting)

| อาการ / Error | สาเหตุที่เป็นไปได้ | วิธีแก้ไข |
|---|---|---|
| `401 Unauthorized` หรือ `403 Forbidden` | ยังไม่ได้ตั้ง `_authToken`, Token หมดอายุ หรือไม่มีสิทธิ์ `read:packages` | ตรวจสอบ PAT ว่ามี scope `read:packages` และตรวจไฟล์ `~/.npmrc` หรือค่า `NODE_AUTH_TOKEN` |
| `404 Not Found` สำหรับ `@nattawut-su/theme-benthic` | ลืมระบุ `@nattawut-su:registry=https://npm.pkg.github.com` ใน `.npmrc` ทำให้ไปค้นหาบน npmjs.com แทน | เพิ่มบรรทัด `@nattawut-su:registry=https://npm.pkg.github.com` ใน `.npmrc` ของโปรเจกต์ |
| `ERR_PNPM_CONFIG_REPLACE_ENV_VAR` (`${NODE_AUTH_TOKEN}`) | `.npmrc` อ้าง `${NODE_AUTH_TOKEN}` แต่ยังไม่ได้ set env var ใน terminal ปัจจุบัน | ตั้งค่า `NODE_AUTH_TOKEN` ใน shell หรือเปลี่ยนไปใช้ **รูปแบบ A** (ใส่ token ใน `~/.npmrc` ระดับ User) |
| สไตล์ Mantine เพี้ยนเมื่อใช้ร่วมกับ Tailwind CSS v4 | ลืมประกาศลำดับ `@layer` ก่อน `@import 'tailwindcss'` | วาง `@layer theme, base, mantine, components, utilities;` ไว้บรรทัดแรกสุดของ `globals.css` |
| Next.js แจ้ง Hydration Mismatch บนแท็ก `<html>` | ลืมใส่ `{...mantineHtmlProps}` หรือ `<BenthicColorSchemeScript />` | ใส่ทั้งคู่ใน `app/layout.tsx` โดย import จาก `@nattawut-su/theme-benthic/server` |
| TypeScript/Runtime error กับ prop `gutter`, `in`, `tree` | ใช้ API เก่าของ Mantine v7/v8 | Mantine v10 เปลี่ยนเป็น `Grid gap`, `Collapse expanded`, `Tree store` (ดูเพิ่มใน `llms.txt`) |
