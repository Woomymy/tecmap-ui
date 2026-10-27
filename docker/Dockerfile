FROM node:24-alpine as base
COPY --from=ghcr.io/pnpm/pnpm:12-alpine /opt/pnpm /opt/pnpm
RUN ln -s /opt/pnpm/pnpm /usr/local/bin/pnpm
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

FROM base AS builder
RUN pnpm install --frozen-lockfile
COPY src ./src
COPY static ./static
COPY tsconfig.json vite.config.ts ./
RUN pnpm run build

FROM base AS prod-modules
RUN pnpm install --frozen-lockfile --prod

FROM node:24-alpine
WORKDIR /app
COPY --from=builder /app/build build/
COPY --from=prod-modules /app/node_modules node_modules/
COPY package.json .
USER node
ENV API_BASE_URL=/ NODE_ENV=production
EXPOSE 3000
CMD [ "node", "build" ]