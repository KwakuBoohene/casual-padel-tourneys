FROM node:22-alpine AS base
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/api/package.json ./apps/api/package.json
COPY apps/web/package.json ./apps/web/package.json
COPY apps/mobile/package.json ./apps/mobile/package.json
COPY packages/shared/package.json ./packages/shared/package.json
# Skip lifecycle scripts: @padel/api postinstall runs prisma generate before schema is copied.
# Compilation needs dev dependencies even when Coolify sets NODE_ENV=production during build.
RUN npm ci --ignore-scripts --include=dev --engine-strict=false

FROM base AS build
# OpenSSL for Prisma on Alpine
RUN apk add --no-cache openssl
COPY . .
# Generate Prisma client for container runtime (linux-musl-arm64), not host.
# Dummy DATABASE_URL only needed for generate; runtime uses real env.
ENV DATABASE_URL="postgresql://local:local@localhost:5432/local"
RUN npx prisma generate --schema=apps/api/prisma/schema.prisma
RUN npm run build --workspace @padel/shared && npm run build --workspace @padel/api

FROM node:22-alpine
WORKDIR /app
# Prisma migrate/query engine on Alpine needs OpenSSL at runtime.
RUN apk add --no-cache openssl
COPY --from=build /app ./
EXPOSE 3004
CMD ["npm", "run", "start", "--workspace", "@padel/api"]
