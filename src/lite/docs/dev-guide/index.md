# 实现与部署

## 脚手架

React + Vite + TypeScript，与 `src/site` 同构。整站只有一页、两幅内联 SVG，没有路由、不读数据、没有文案段落。

```
src/lite/
├── src/App.tsx        # 两幅图：Stores（门店与中央厨房）、Inside（餐厅与后厨）
├── src/App.test.tsx   # 图形结构 + 交互 + 「不写字说明」三条判据
├── src/main.tsx
├── index.html
└── vite.config.ts / vitest.config.ts
```

产品档案的六份数据在 `src/studio/assets/data/product/`，原型页在 `src/studio/assets/prototype/`——都不在本端。

## 图的坐标与可改点

- 两幅 SVG 都用固定 `viewBox`（352×210、340×196），宽度 100%，窄屏等比缩，不横向滚动。
- 门店那四个节点是唯一的交互：`role="button"` + `aria-pressed`，点或回车把选中的门店名交给第二幅图的图注；选中态只在本层加重，不改数据。
- 颜色只用纸色系三个灰阶（`.band` / `.pill` / `.flow`），不新增色板；`overflow: visible` 让药丸阴影不被裁。

## 命令

```bash
npm run dev / build / lint / test / preview
```

`predev` / `prebuild` / `pretest` 仍会跑 `src/scripts/gen-versions.mjs`，它写的是 site 与 studio 的数据，与本端无关（生成器先落在 lite 的 package 脚本里，尚未迁走）。

## 部署

推 `lite/*` tag 触发 `.github/workflows/deploy-lite.yml`：构建静态站 → 上传 OSS 桶 `qtcloud-product-lite` → 刷新 CDN `lite.product.cloud.quanttide.com`。

## 约束

- **展示而非告知**：不加段落、不加结论句、不加卡片清单；要表达关系就改位置、连线与箭头。测试里断言 `p` 元素为 0、无 `.sec/.role/.cloud/.pair` 类。
- **只画框架不画状态**：四朵云各治什么混乱、配方流转、客户与验收都是暂定表述，不进图。
- **零操作**：门店节点只切换图注，没有写接口；没有 `<button>` 与 `<a>`。
- 手机优先：窄屏一列读完。
