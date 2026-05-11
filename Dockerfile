FROM node:20-alpine AS builder

WORKDIR /app

# Needed for prisma engine
RUN apk add --no-cache openssl

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx prisma generate

# Build Next.js
# Provide a dummy DATABASE_URL just so Next.js build step doesn't crash
ENV DATABASE_URL="postgresql://postgres:password@localhost:5432/dummy"
RUN npm run build

# ─── Runner ───────────────────────────────────────────────────────────────────
FROM node:20-alpine AS runner
WORKDIR /app

RUN apk add --no-cache openssl

COPY --from=builder /app/package.json ./
COPY --from=builder /app/package-lock.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts

EXPOSE 3000

ENV NODE_ENV=production

# Default CMD — overridden by docker-compose entrypoint which runs migrations first
CMD ["npm", "run", "start"]
