FROM node:22-bookworm-slim@sha256:c88745c2d38bc82ba20d2bdfdb18423b1d2b8968dbcfc6dbae140044ed14b31e
WORKDIR /app
COPY server/package.json server/package-lock.json ./server/
RUN npm ci --prefix server --omit=dev --ignore-scripts --no-audit --no-fund && npm cache clean --force
COPY server/index.mjs server/save-api.mjs ./server/
COPY src/operativeRoster.js src/operativeIdentity.js src/campaignChapters.js ./src/
ARG TACTICAL_SOURCE_SHA=
USER 65532:65532
ENV NODE_ENV=production TACTICAL_SAVE_PORT=8080 TACTICAL_BUILD_SHA=$TACTICAL_SOURCE_SHA
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=8s --start-period=20s --retries=3 CMD ["node","-e","fetch('http://127.0.0.1:8080/readyz',{signal:AbortSignal.timeout(6000)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node","server/index.mjs"]
