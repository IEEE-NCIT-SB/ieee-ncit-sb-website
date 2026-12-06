FROM node:22-alpine AS base
RUN apk add --no-cache libc6-compat
WORKDIR /app

# ---- dependencies ----
FROM base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN printf 'dangerouslyAllowAllBuilds=true\n' > .npmrc \
  && corepack enable pnpm \
  && pnpm install --frozen-lockfile

# ---- migrate / seed tooling ----
FROM base AS migrate
COPY --from=deps /app/node_modules ./node_modules
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY drizzle.config.ts ./
COPY lib ./lib
COPY scripts ./scripts
COPY config ./config
COPY site ./site
COPY data ./data
RUN corepack enable pnpm
ENV NODE_ENV=production
# Never auto-approve schema changes that can truncate or drop production data.
CMD ["pnpm", "exec", "drizzle-kit", "push"]

# ---- build Next.js ----
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
ENV NODE_ENV=production
# Dummy values so Next can compile Auth/config at build time
ENV AUTH_SECRET=build-time-secret
ENV DATABASE_URL=postgresql://build:build@localhost:5432/build
# Optional public build-time config (inlined into client bundles when provided)
ARG NEXT_PUBLIC_APP_URL=""
ARG NEXT_PUBLIC_ANALYTICS_PROVIDER=""
ARG NEXT_PUBLIC_ANALYTICS_HOST=""
ARG NEXT_PUBLIC_ANALYTICS_DOMAIN=""
ARG NEXT_PUBLIC_ANALYTICS_SITE_ID=""
ARG NEXT_PUBLIC_ANALYTICS_API_KEY=""
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_ANALYTICS_PROVIDER=$NEXT_PUBLIC_ANALYTICS_PROVIDER
ENV NEXT_PUBLIC_ANALYTICS_HOST=$NEXT_PUBLIC_ANALYTICS_HOST
ENV NEXT_PUBLIC_ANALYTICS_DOMAIN=$NEXT_PUBLIC_ANALYTICS_DOMAIN
ENV NEXT_PUBLIC_ANALYTICS_SITE_ID=$NEXT_PUBLIC_ANALYTICS_SITE_ID
ENV NEXT_PUBLIC_ANALYTICS_API_KEY=$NEXT_PUBLIC_ANALYTICS_API_KEY
RUN corepack enable pnpm && pnpm run build

# ---- production runner ----
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV HOME=/tmp

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Startup schema-sync & optional admin-bootstrap tooling (isolated from Next standalone)
COPY --from=deps /app/node_modules ./tooling/node_modules
COPY package.json tsconfig.json drizzle.config.ts ./tooling/
COPY lib/db ./tooling/lib/db
COPY lib/auth/password.ts ./tooling/lib/auth/password.ts
COPY scripts/create-admin.ts ./tooling/scripts/create-admin.ts
COPY scripts/docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh

USER nextjs
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=60s --retries=3 \
  CMD node -e "const port = process.env.PORT || 3000; fetch('http://127.0.0.1:' + port + '/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["./docker-entrypoint.sh"]
