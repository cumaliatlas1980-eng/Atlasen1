FROM node:24-bookworm-slim

WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ ca-certificates \
  && rm -rf /var/lib/apt/lists/*

RUN corepack enable && corepack prepare pnpm@10.24.0 --activate

COPY package.json pnpm-workspace.yaml .npmrc tsconfig.base.json turbo.json ./
COPY apps/api ./apps/api
COPY packages/database ./packages/database
COPY packages/domain ./packages/domain

RUN pnpm install --no-frozen-lockfile
RUN pnpm --filter @atlasen/api build

ENV NODE_ENV=production
EXPOSE 3000

CMD ["pnpm", "--filter", "@atlasen/api", "start"]
