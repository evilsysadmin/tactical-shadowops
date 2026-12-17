FROM node:22-alpine
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY server.js health.js progressStore.js ./
USER node
EXPOSE 8080
CMD ["node", "server.js"]
