# syntax=docker/dockerfile:1

FROM node:26-bookworm-slim
WORKDIR /app

RUN apt-get update \
  && apt-get install -y --no-install-recommends python3 make g++ openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/* \
  && mkdir -p /data

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npx prisma generate && npm run build

RUN mkdir -p .next/standalone/src/lib/douyin \
  && cp src/lib/douyin/a-bogus.js .next/standalone/src/lib/douyin/a-bogus.js \
  && cp -r public .next/standalone/public \
  && cp -r .next/static .next/standalone/.next/static

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
ENV DATABASE_URL=file:/data/kidwatch.db
ENV NEXT_TELEMETRY_DISABLED=1
EXPOSE 3000
VOLUME ["/data"]

CMD ["sh", "-c", "npx prisma db push --accept-data-loss && node .next/standalone/server.js"]
