# syntax=docker/dockerfile:1

FROM node:22-alpine AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# Data Qur'an, hadis, doa, dzikir diunduh di layer sendiri supaya ter-cache.
COPY scripts ./scripts
RUN npm run seed:fetch

ARG VITE_SITE_URL
ARG VITE_VAPID_PUBLIC_KEY
ARG VITE_PRAYER_API_BASE
ARG VITE_QURAN_API_BASE
ARG VITE_DEFAULT_LOKASI_ID
ARG VITE_DEFAULT_LOKASI_NAMA

COPY . .
RUN npm run build

FROM nginx:1.27-alpine AS runtime
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null || exit 1
