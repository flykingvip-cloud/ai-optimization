FROM node:22-slim AS builder
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml tsconfig.json tsconfig.build.json ./
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY packages/shared-contracts ./packages/shared-contracts
COPY services ./services
RUN pnpm run build

FROM node:22-slim AS runtime
WORKDIR /app
RUN corepack enable && mkdir -p /data && chown -R node:node /data
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod --ignore-scripts
COPY --from=builder /app/dist ./dist
USER node
ENV NODE_ENV=production
ENV PORT=8090
ENV HOST=0.0.0.0
ENV AI_OPT_DB_PATH=/data/ai-optimization.sqlite
EXPOSE 8090
HEALTHCHECK --interval=30s --timeout=5s --retries=5 --start-period=15s \
  CMD node -e "fetch('http://127.0.0.1:8090/healthz').then((r)=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "dist/services/http-api/src/main.js"]
