# syntax=docker/dockerfile:1
# Next.js is exported to static files at build time; at runtime a small Go
# server (server/) serves them, proxies /v1 to the backend and keeps the
# session cookie. No Node.js in the runtime image.

FROM node:22-alpine AS web
RUN apk add --no-cache libc6-compat
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
ENV NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
# Baked into the static bundle at build time.
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID
ARG APP_URL
ARG RAILWAY_PUBLIC_DOMAIN
ENV NEXT_PUBLIC_GOOGLE_CLIENT_ID=$NEXT_PUBLIC_GOOGLE_CLIENT_ID \
    APP_URL=$APP_URL \
    RAILWAY_PUBLIC_DOMAIN=$RAILWAY_PUBLIC_DOMAIN
COPY . .
RUN pnpm build

FROM golang:1.25-alpine AS server
WORKDIR /src
COPY server/go.mod server/go.sum* ./
RUN go mod download
COPY server/ ./
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/fe-server .

FROM gcr.io/distroless/static-debian12:nonroot
WORKDIR /app
COPY --from=server /out/fe-server /app/fe-server
COPY --from=web /app/out /app/out
ENV PORT=3000 \
    STATIC_DIR=/app/out \
    GOMEMLIMIT=48MiB
EXPOSE 3000
USER nonroot:nonroot
ENTRYPOINT ["/app/fe-server"]
