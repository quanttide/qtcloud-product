# CHANGELOG

## [0.1.0-beta.1] - 2026-12-05

### 首个 beta：第一屏「现在是什么状态」

- 手机优先单列：产品版本 + 五个组件各自的版本与阶段（设计 / 骨架 / 预览 / 上线）
- 数据在构建时从仓内版本文件读出（`scripts/gen-products.mjs`），不手写、不猜；阶段是人的判断，依据写在脚本的 STAGE_NOTE 里
- 零按钮、零写请求——它只回答「现在什么状态」
- 给出「截至」日期，让看到的人知道这是什么时候的事实

## [0.1.0] - 2026-11-04

### Added

- 工程初始化：React 19 + TypeScript + Vite + ESLint + Vitest，与 `src/site` 同构（对齐 qtclass-lite 脚手架）
- 首屏：轻量端标题一句话
- 部署工作流 `deploy-lite.yml`：`lite/*` tag 构建后上传 OSS 桶 `qtcloud-product-lite` 并刷新 CDN `lite.product.cloud.quanttide.com`（桶与子域待开通）
