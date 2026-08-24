# 小满记词 · 前端（多语言听写测验独立应用）

一个用纯 HTML/CSS/JavaScript 编写的单页应用，通过 **Next.js 16（App Router）** 包装后部署到 Vercel。
**业务代码零重构**——原 `index.html` 完整保留在 `public/index.html`，由 Next.js 负责路由与环境变量注入。

## 项目结构

```
├── app/
│   ├── layout.js             # 极简根布局（仅基础元数据，不影响原 HTML 样式）
│   ├── page.js               # 根路径 "/" → redirect("/index.html")
│   └── index-page/route.js   # 服务端读取 public/index.html 并注入环境变量（方案 A）
├── public/
│   └── index.html            # 原始单页应用（未重构）
├── next.config.js            # env 配置 + beforeFiles rewrite
├── .env.example              # 环境变量模板
└── .env.local                # 本地环境变量（已被 .gitignore 忽略）
```

## 工作原理

1. 访问 `/` → `app/page.js` 返回 **307** 重定向到 `/index.html`。
2. 请求 `/index.html` 时，`public/index.html` 静态文件会优先响应同名路径，
   因此 `next.config.js` 用 **`beforeFiles` rewrite** 将其转发到内部路由 `/index-page`。
3. `app/index-page/route.js` 在服务端读取 `public/index.html`，并把环境变量
   `API_GATEWAY_URL` 以 `<script>window.API_GATEWAY_URL = "..."</script>` 的形式
   注入到 `<head>` 中（这就是“方案 A：服务端渲染注入全局 JS 变量”）。
4. 页面内脚本通过 `window.API_GATEWAY_URL` 读取该变量（无硬编码回退），因此
   AWS Polly 语音合成、Excel 加载、测验等功能全部正常工作。

> **为什么不用静态导出（`output: 'export'`）？**
> 环境变量注入依赖服务端路由处理器（route handler），而静态导出不支持路由处理器。
> 所以本项目采用 Vercel 默认的**混合部署**（Node 运行时），这也是 Vercel 的标准模式。

## 环境变量

| 变量 | 说明 | 默认值 |
| --- | --- | --- |
| `API_GATEWAY_URL` | AWS API Gateway 地址（构建时注入） | 无（必须配置，否则 API 不可用） |

- 本地开发：复制 `.env.example` 为 `.env.local`，填入真实的 `API_GATEWAY_URL`（`.env.local` 已被 gitignore 忽略）。
- Vercel 部署：在项目 → Settings → Environment Variables 中配置 `API_GATEWAY_URL`，构建时自动读取。
- **安全提示**：代码中没有任何硬编码的 API 地址，切勿把真实地址写进任何会被提交的文件。

## 本地开发

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # 生产构建
npm run start      # 本地运行生产构建
```

## 部署到 Vercel

### 方式一：Git（推荐）

```bash
git init
git add -A
git commit -m "init"
```

然后在 Vercel 导入该仓库：
1. Vercel 会自动识别为 **Next.js** 框架（无需手动配置）。
2. 在 Project Settings → Environment Variables 中添加 `API_GATEWAY_URL`。
3. Deploy。访问你的域名即可。

### 方式二：Vercel CLI

```bash
npm i -g vercel
vercel
```

> 若要在 Vercel 上改变 API 地址，只需更新项目环境变量并重新部署即可。

## 常见问题

- **直接访问 `/index.html` 也能工作**：rewrite 对所有来源的 `/index.html` 请求生效。
- **页面内样式/字体完全不变**：`/index.html` 由路由处理器原样返回
  `public/index.html`，Next.js 的 layout 不参与渲染，不会覆盖原有 `<head>`。
