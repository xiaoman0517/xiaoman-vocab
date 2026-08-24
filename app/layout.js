// 根布局：保持极简，仅提供基础元数据。
//
// 注意：实际的业务页面由 public/index.html 直接提供（带自己的 <head>），
// 该文件通过 app/index-page/route.js 原样返回，完全绕开本 layout，
// 因此本 layout 不会覆盖页面原有的样式。
// 本 layout 只服务于根路径 "/"，而根路径会立即 redirect 到 /index.html。

export const metadata = {
  title: '多语言听写测验独立应用',
  description:
    '基于 AWS Polly 语音合成、支持 Excel 加载与测验功能的多语言听写测验独立应用。',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
