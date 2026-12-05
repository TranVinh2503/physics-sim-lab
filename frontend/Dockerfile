# Frontend (Next.js). Build từ thư mục gốc:  docker build -f frontend/Dockerfile .
# BACKEND_URL được ghi vào cấu hình chuyển tiếp /api lúc build, nên phải truyền khi build.
FROM node:22-bookworm-slim AS build
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*
ARG BACKEND_URL=http://backend:4000
ENV BACKEND_URL=$BACKEND_URL
COPY package.json package-lock.json ./
COPY shared/package.json shared/
COPY backend/package.json backend/
COPY frontend/package.json frontend/
COPY backend/prisma backend/prisma
# Cài cả backend vì frontend dùng kiểu dữ liệu (TypeScript) của API khi build.
RUN npm ci
COPY shared shared
COPY backend backend
COPY frontend frontend
RUN npm run build -w frontend

FROM node:22-bookworm-slim
WORKDIR /app
ARG BACKEND_URL=http://backend:4000
ENV NODE_ENV=production BACKEND_URL=$BACKEND_URL HOSTNAME=0.0.0.0
COPY --from=build /app/package.json ./
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/shared ./shared
COPY --from=build /app/frontend/package.json /app/frontend/next.config.ts ./frontend/
COPY --from=build /app/frontend/.next ./frontend/.next
COPY --from=build /app/frontend/public ./frontend/public
WORKDIR /app/frontend
USER node
EXPOSE 3000
CMD ["npx", "next", "start", "-p", "3000"]
