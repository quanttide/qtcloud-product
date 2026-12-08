# 实现与部署

## 脚手架

React + Vite + TypeScript，与 `src/site` 同构；两级路由在 `App.tsx`。

```
src/lite/
├── src/App.tsx        # 两级路由（清单 / 一个产品）+ 四段渲染
├── src/data/          # products / versions / release / requirement / prototype
├── src/main.tsx
├── index.html
└── vite.config.ts / vitest.config.ts
```

`versions.json` 由 `src/scripts/gen-versions.mjs` 生成（`predev` / `prebuild` / `pretest` 会自动跑）；`release.json`、`products.json`、`requirement.json`、`prototype.json`、`plan.json` 手工维护。

## 命令

```bash
npm run dev / build / lint / test / preview
```

## 路由

路径路由，不带 `#`：`/` 清单、`/products/<产品>` 一个产品。页面按 `window.location.pathname` 渲染，站内链接是真 `<a href>`，点了走整页跳转。

深链接靠 OSS 的 404.html 兼底：部署时把 `index.html` 拷一份成 `404.html`，`/products/qtclass` 这类路径拿到的还是应用本体，前端再按路径渲染。

## 部署

推 `lite/*` tag 触发 `.github/workflows/deploy-lite.yml`：构建静态站 → 上传 OSS 桶 `qtcloud-product-lite` → 刷新 CDN `lite.product.cloud.quanttide.com`。

## 约束

- 只读：不引入写接口调用，不放任何会改变状态的操作
- 与工作台共用服务端契约，不另立数据结构
- 需求、原型与计划三份数据是快照，源头改了就手工同步一次；发布事实仍以服务端为准
- 原型页（`public/qtclass/prototype-lite.html`）的真身在档案仓，本仓留一份跟着发；本地 `gen:data` 会从档案仓覆盖过来，CI 看不到档案仓、用仓库里那份。改原型改档案仓那份，提交前先在本地跑一遍 `npm run build` 或 `npm run gen:data` 同步
- 手机优先：一屏能看完「状态 + 待办 + 最近结果」
