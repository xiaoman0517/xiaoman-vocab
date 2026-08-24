import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

// ============================================================
// 方案 A 的实现：服务端渲染注入全局 JavaScript 变量
//
// 静态 HTML 无法直接读取环境变量，因此这里在服务端读取
// public/index.html，并把环境变量 API_GATEWAY_URL 以
// <script>window.API_GATEWAY_URL = "..."</script> 的形式
// 注入到 <head> 中，页面内脚本通过
//   const API_GATEWAY_URL = window.API_GATEWAY_URL;
// 读取该变量（无硬编码回退；环境变量未配置时 API 将不可用）。
//
// 说明：public/index.html 静态文件会优先响应 "/index.html"，
// 所以本路由处理器挂在内部路径 "/index-page" 下，并通过
// next.config.js 的 beforeFiles rewrite 将 "/index.html"
// 转发到这里（浏览器地址栏仍显示 /index.html）。
// ============================================================

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const filePath = join(process.cwd(), 'public', 'index.html');
  const html = await readFile(filePath, 'utf8');

  const apiGatewayUrl = process.env.API_GATEWAY_URL || '';

  // 转义 `<` 防止 URL 中出现 `</script>` 提前闭合脚本标签
  const safeUrl = apiGatewayUrl.replace(/</g, '\\u003c');
  const injectedScript = `<script>window.API_GATEWAY_URL = ${JSON.stringify(
    safeUrl
  )};</script>`;

  const finalHtml = html.replace('</head>', `${injectedScript}</head>`);

  return new Response(finalHtml, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}
