import type { NextConfig } from 'next';
import path from 'node:path';

/** Địa chỉ backend (Express). Trình duyệt gọi /api/... của frontend, Next.js chuyển tiếp sang đây,
    nên cookie đăng nhập dùng chung một tên miền, không cần CORS. */
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:4000';

const nextConfig: NextConfig = {
  poweredByHeader: false,
  transpilePackages: ['@bpl/shared'],
  turbopack: { root: path.join(import.meta.dirname, '..') },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${BACKEND_URL}/api/:path*` }];
  },
};

export default nextConfig;
