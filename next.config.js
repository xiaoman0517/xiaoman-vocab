/** @type {import('next').NextConfig} */
const nextConfig = {
  // ============================================================
  // 方案 A：通过 next.config.js 的 env 配置注入环境变量
  // - 构建时会将 process.env.API_GATEWAY_URL 内联到编译产物中
  // - Vercel 构建时会自动读取项目环境变量（未配置则 API 不可用）
  // ============================================================
  env: {
    // 无硬编码默认值：仅从环境变量读取，避免泄露 API 地址
    API_GATEWAY_URL: process.env.API_GATEWAY_URL,
  },

  // ============================================================
  // "/index.html" 由内部路由 "/index-page" 提供（服务端注入环境变量）。
  // 由于 public/index.html 静态文件会优先响应同名路径，
  // 这里用 beforeFiles rewrite 在静态文件之前拦截该请求。
  // 注意：rewrite 是服务端内部转发，浏览器地址栏仍显示 /index.html。
  // ============================================================
  async rewrites() {
    return {
      beforeFiles: [
        {
          source: '/index.html',
          destination: '/index-page',
        },
      ],
    };
  },

  // 确保 public/index.html 被包含进 Vercel Serverless 函数包，
  // 避免 /index-page 路由处理器在云端运行时读不到文件。
  outputFileTracingIncludes: {
    '/index-page': ['./public/index.html'],
  },
};

module.exports = nextConfig;
