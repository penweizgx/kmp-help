# syntax=docker/dockerfile:1

FROM node:22-alpine AS builder
WORKDIR /workspace

ARG DOCS_BASE=/help/
ENV CI=true \
    DOCS_BASE=${DOCS_BASE} \
    PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 \
    PNPM_HOME=/pnpm \
    PATH=/pnpm:$PATH

RUN apk add --no-cache git && \
    corepack enable && corepack prepare pnpm@10 --activate

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-docs,target=/pnpm/store \
    pnpm install --frozen-lockfile

COPY .git ./.git
COPY .vitepress ./.vitepress
COPY docs ./docs
RUN pnpm run docs:build

FROM nginx:1.27-alpine AS runtime

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /workspace/.vitepress/dist /usr/share/nginx/html/help

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD wget -qO- http://127.0.0.1/healthz > /dev/null || exit 1
