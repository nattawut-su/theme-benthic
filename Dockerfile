ARG CSP_MODE=report-only
FROM node:24-alpine AS base
RUN npm install -g pnpm@12.31.0
WORKDIR /app

FROM base AS deps
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY packages/theme/package.json ./packages/theme/package.json
COPY apps/showcase/package.json ./apps/showcase/package.json
RUN pnpm install --frozen-lockfile

FROM deps AS builder
ARG CSP_MODE
ENV CSP_MODE=$CSP_MODE
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm --filter @nattawut-su/theme-benthic build && pnpm --filter @nattawut-su/showcase build

FROM node:24-alpine AS runner
ARG CSP_MODE
ENV CSP_MODE=$CSP_MODE
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder --chown=nextjs:nodejs /app/apps/showcase/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/showcase/.next/static ./apps/showcase/.next/static
COPY --from=builder --chown=nextjs:nodejs /app/apps/showcase/public ./apps/showcase/public

USER nextjs
EXPOSE 3000

CMD ["node", "apps/showcase/server.js"]
