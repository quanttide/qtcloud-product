# 实现与部署

## 脚手架

React + Vite + TypeScript，与 `src/site` 同构；当前只有首屏 `App.tsx`。

```
src/lite/
├── src/App.tsx        # 首屏与分层（产品 → 结构 → 需求 → 原型 → 发布）
├── src/data/          # products / versions / release / requirement / prototype
├── src/main.tsx
├── index.html
└── vite.config.ts / vitest.config.ts
```

`versions.json` 由 `src/scripts/gen-versions.mjs` 生成（`predev` / `prebuild` / `pretest` 会自动跑）；`release.json`、`products.json`、`requirement.json`、`prototype.json` 手工维护。

## 命令

```bash
npm run dev / build / lint / test / preview
```

## 部署

推 `lite/*` tag 触发 `.github/workflows/deploy-lite.yml`：构建静态站 → 上传 OSS 桶 `qtcloud-product-lite` → 刷新 CDN `lite.product.cloud.quanttide.com`。

判据：**桶与子域尚未开通**，首发前要在 `manifests/terraform` 补站点桶与 CDN。

## 约束

- 只读：不引入写接口调用，不放任何会改变状态的操作
- 与工作台共用服务端契约，不另立数据结构
- 需求与原型两份数据是快照，源头改了就手工同步一次；发布事实仍以服务端为准
- 原型页（`public/qtclass/lite.html`）的真身在档案仓，本仓留一份跟着发；本地 `gen:data` 会从档案仓覆盖过来，CI 看不到档案仓、用仓库里那份。改原型改档案仓那份，提交前先在本地跑一遍 `npm run build` 或 `npm run gen:data` 同步
- 手机优先：一屏能看完「状态 + 待办 + 最近结果」
