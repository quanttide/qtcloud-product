# 实现与部署

## 脚手架

React + Vite + TypeScript，与 `src/site` 同构；当前只有首屏 `App.tsx`。

```
src/lite/
├── src/App.tsx        # 首屏
├── src/main.tsx
├── index.html
└── vite.config.ts / vitest.config.ts
```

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
- 手机优先：一屏能看完「状态 + 待办 + 最近结果」
