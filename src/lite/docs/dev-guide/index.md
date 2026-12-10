# 实现与部署

## 脚手架

React + Vite + TypeScript，与 `src/site` 同构。整站只有一页：`App.tsx` 里六段内容全是常量，没有路由、不读数据。

```
src/lite/
├── src/App.tsx        # 一页架构说明：端位 / 两层关系 / 配方 / 四朵云 / 客户 / 出口
├── src/App.test.tsx   # 六段内容 + 两条边界（无清单、无版本号）
├── src/main.tsx
├── index.html
└── vite.config.ts / vitest.config.ts
```

产品档案的六份数据（清单、结构、需求、原型、计划、发布轨道）不在这里，在 `src/studio/assets/data/product/`；原型页在 `src/studio/assets/prototype/`。想改内容就改这一页，想改事实就去工作台那侧。

## 命令

```bash
npm run dev / build / lint / test / preview
```

`predev` / `prebuild` / `pretest` 仍会跑 `src/scripts/gen-versions.mjs`：它写的是 site 与 studio 的 `versions.json`、studio 的发布快照，与本端无关（保留这层是因为生成器先落在 lite 的 package 脚本里，尚未迁走）。

## 部署

推 `lite/*` tag 触发 `.github/workflows/deploy-lite.yml`：构建静态站 → 上传 OSS 桶 `qtcloud-product-lite` → 刷新 CDN `lite.product.cloud.quanttide.com`。产物里不再有 `qtclass/` 原型目录。

## 约束

- **不摆厨房信息**：组件版本、阶段、需求故事、原型锚点、迭代计划、发布轨道一律不上这一端；测试里 `已发 N 站`、`0.1.0-beta` 两条断言守住这条线
- **零操作**：没有按钮、没有表单、没有写接口
- **口径只认口述**：页面文字以创始人在 CEO 办公室（2026-12-10）的科普为准，改文案先改口径
- **出口唯一**：内部事实只留一条去工作台的链接（`studio.product.cloud.quanttide.com`），不做第二份快照
- 手机优先：窄屏一列读完，不横向滚动
