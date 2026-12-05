# CHANGELOG

## [0.1.0-beta.3] - 2026-12-05

### 按渐进式披露重排

- beta.2 把最近一版、四站进度、五个组件堆在同一屏，进来的人不知道先看什么
- 改三层，一层只回答一件事：所有产品 → 一个产品的组件结构 → 这一版的发布情况
- hash 路由 `#/p/<产品>` 与 `#/p/<产品>/release`，每层都有退回上一层的入口；三层都没有按钮

## [0.1.0-beta.2] - 2026-12-05

### 打回重做：首屏换成只有 Lite 能给的东西

- beta.1 的首屏是五个组件的版本与阶段，和官网「产品状态」那张静态图内容重合，违反本仓 ROADMAP 自己定的判据：能被打发到官网的不该出现在 Lite
- 首屏改为「最近一版」：版本号 + 四站进度（0 GitHub Release / 1 官网 / 2.1 FlatPark / 2.2 Snap）+ 每站状态与日期——这些官网给不了
- 组件版本降为第二屏，标明是补充
- 版本事实改为单一来源：`src/scripts/gen-versions.mjs` 从仓内读，site 与 lite 吃同一份输出；site 原先硬编码的版本号（写着 alpha.10、实际已 beta.2）随之作废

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
