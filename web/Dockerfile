# syntax=docker/dockerfile:1

FROM node:22-alpine
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts

COPY . .
RUN npx prisma generate && npm run build

RUN mkdir -p .next/standalone/src/lib/douyin \
    && cp src/lib/douyin/a-bogus.js .next/standalone/src/lib/douyin/a-bogus.js \
    && cp -r public .next/standalone/public \
    && cp -r .next/static .next/standalone/.next/static

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
EXPOSE 3000

CMD ["sh", "-c", "npx prisma db push --accept-data-loss && node .next/standalone/server.js"]
