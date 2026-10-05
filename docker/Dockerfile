FROM ghcr.io/pnpm/pnpm:12 AS builder

WORKDIR /app

COPY ./src ./src
COPY ./static ./static
COPY ./package.json ./package.json
COPY ./pnpm-lock.yaml ./pnpm-lock.yaml
COPY ./pnpm-workspace.yaml ./pnpm-workspace.yaml
COPY ./tsconfig.json ./tsconfig.json
COPY ./vite.config.ts ./vite.config.js

ARG PUBLIC_API_BASE_URL=/
ENV PUBLIC_API_BASE_URL=$PUBLIC_API_BASE_URL
RUN pnpm install --frozen-lockfile
RUN pnpm run build

FROM caddy:2.11.4-alpine

WORKDIR /app
COPY --from=builder /app/build /app
COPY ./docker/Caddyfile /etc/caddy/Caddyfile
