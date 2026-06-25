# ── Stage 1: Build Angular ───────────────────────────────────
FROM node:20-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci --silent

COPY . .
RUN npm run build:prod

# ── Stage 2: Serve via nginx ─────────────────────────────────
FROM nginx:1.27-alpine AS runtime

# Copia build do Angular
COPY --from=build /app/dist/srm-credit-engine-frontend/browser /usr/share/nginx/html

# Config nginx para SPA (Angular Router)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
