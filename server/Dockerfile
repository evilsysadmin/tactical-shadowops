FROM node:22-bookworm-slim
WORKDIR /app
COPY server/package.json server/package-lock.json ./server/
RUN npm ci --prefix server --omit=dev --ignore-scripts --no-audit --no-fund && npm cache clean --force
COPY server/index.mjs server/save-api.mjs ./server/
COPY src/operativeRoster.js src/operativeIdentity.js ./src/
USER node
ENV NODE_ENV=production TACTICAL_SAVE_PORT=9280
EXPOSE 9280
HEALTHCHECK --interval=30s --timeout=8s --start-period=20s --retries=3 CMD ["node","-e","fetch('http://127.0.0.1:9280/readyz',{signal:AbortSignal.timeout(6000)}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node","server/index.mjs"]
