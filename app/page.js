import { redirect } from 'next/navigation';

// 根路径 "/" 重定向到 "/index.html"（即 public/index.html 页面）。
// redirect() 使用 307 状态码，由 Next.js 服务端返回。

// 注意：必须标记为动态渲染，否则静态预渲染 / 时会尝试写入
// `.next/server/app/index.html` 文件，与 index.html 目录段
// 冲突（EISDIR）。改为动态渲染后该冲突消失。
export const dynamic = 'force-dynamic';

export default function Home() {
  redirect('/index.html');
}
