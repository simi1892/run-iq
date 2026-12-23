# syntax=docker/dockerfile:1
# Multi-stage build following the Vite+ Docker guide (https://viteplus.dev/guide/docker).
# All base images are pinned to exact tags.

# --- deps: install dependencies with the official Vite+ toolchain image ---
FROM ghcr.io/voidzero-dev/vite-plus:1.11.1 AS deps
WORKDIR /app
COPY --chown=vp:vp package.json pnpm-lock.yaml pnpm-workspace.yaml .node-version ./
RUN vp install --frozen-lockfile

# --- build-app: production build; fails if Storybook content reaches dist ---
FROM deps AS build-app
COPY --chown=vp:vp . .
RUN vp build
RUN if grep -rEil "storybook|\.stories" dist; then echo "Storybook content found in dist" >&2; exit 1; fi

# --- app: static files only ---
FROM nginx:1.30.9-alpine3.24 AS app
COPY --from=build-app /app/dist /usr/share/nginx/html

# --- build-storybook: static design-system catalog (development tool only) ---
FROM deps AS build-storybook
COPY --chown=vp:vp . .
RUN vp run build-storybook

# --- storybook: static catalog served separately from the app ---
FROM nginx:1.30.9-alpine3.24 AS storybook
COPY --from=build-storybook /app/storybook-static /usr/share/nginx/html
