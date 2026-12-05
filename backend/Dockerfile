# Backend (Express + Prisma). Build từ thư mục gốc:  docker build -f backend/Dockerfile .
FROM node:22-bookworm-slim
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/
COPY frontend/package.json frontend/
COPY backend/prisma backend/prisma
RUN npm ci -w backend -w shared
COPY shared shared
COPY backend backend
ENV NODE_ENV=production PORT=4000
WORKDIR /app/backend
USER node
EXPOSE 4000
# Áp dụng migration rồi chạy máy chủ.
CMD ["sh", "-c", "npx prisma migrate deploy && npm start"]
