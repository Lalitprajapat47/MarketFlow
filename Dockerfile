# Multi-stage build. One image, three possible entry points (web app,
# campaign worker, publishing worker) selected by CMD in docker-compose.yml —
# this keeps dependencies and the Prisma client in sync across all three
# instead of maintaining separate Dockerfiles.

FROM node:22-alpine AS base
RUN apk add --no-cache openssl

# ---- Dependencies ----
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY prisma ./prisma
RUN npm ci --legacy-peer-deps


# ---- Build ----
FROM base AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npx prisma generate

# Public Cloudinary configuration required at Next.js build time
ARG NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
ARG NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET

RUN npm run build


# ---- Production image ----
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs \
  && adduser --system --uid 1001 nextjs

# Next.js standalone output (see next.config.ts's output: "standalone")
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# The workers aren't part of the Next.js build, so they're copied in
# separately along with the pieces they import from lib/, plus the
# full node_modules (they run via tsx, not the Next.js bundler).
COPY --from=builder /app/workers ./workers
COPY --from=builder /app/lib ./lib
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

USER nextjs

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Overridden by docker-compose.yml's `command:` for the worker/publisher services.
CMD ["node", "server.js"]
