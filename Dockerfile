FROM node:24-alpine AS build
WORKDIR /app
RUN apk add --no-cache font-dejavu
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG SITE_URL=https://stanley-bogne.me
RUN SITE_URL="$SITE_URL" npm run build

FROM nginx:stable-alpine AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/portfolio/browser /usr/share/nginx/html
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -q -O /dev/null http://127.0.0.1/healthz || exit 1
