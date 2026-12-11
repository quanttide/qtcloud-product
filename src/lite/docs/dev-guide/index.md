# 实现与部署

## 脚手架

React + Vite + TypeScript，与 `src/site` 同构。整站两个页面（架构 / 清单），用一个 `tab` 状态切，不上路由、不读数据；顶栏与底栏固定，正文滚动。

```
src/lite/
├── src/App.tsx        # 两幅图（Stores / Inside）加货架 SHELF：域名常量 + 渲染；App 管 tab 与选中的门店
├── src/App.test.tsx   # 页面切换 + 图形结构 + 交互 + 货架地址 + 「不写字说明」判据
├── src/main.tsx
├── index.html
└── vite.config.ts / vitest.config.ts
```

产品档案的六份数据在 `src/studio/assets/data/product/`，原型页在 `src/studio/assets/prototype/`——都不在本端。

## 布局：顶栏、正文、底栏

- 顶栏 `.topbar` 与底栏 `.tabbar` 都是 `position: fixed` + `max-width: 36rem` 居中；正文 `.page` 的上下 padding 把两条栏让出来，并叠上 `env(safe-area-inset-*)`。
- 顶栏只有一行居中页名（17px/600），底栏两个等宽标签（图标 24px + 10px 文字），当前页用纸色系的金 `#8a6f34`，靠 `aria-current="page"` 上色。
- 两页的是同一个 `tab` 状态：`arch` 渲染 `Stores` + `Inside`，`list` 渲染 `Shelf`。不引路由，也不用 URL。
- 选中的门店也在 `App` 一处：架构页选中它改第二幅图的图注，切到清单时用 `useEffect` 滚到那一块（`[data-entry]` 定位，`scrollIntoView` 可选链，jsdom 里没这个方法）。

## 图的坐标与可改点

- 两幅 SVG 都用固定 `viewBox`（352×210、340×196），宽度 100%，窄屏等比缩，不横向滚动。
- 图上两层的节点都可点：`role="button"` + `aria-pressed`，点或回车把选中的名字交给第二幅图的图注与货架；选中态只在本层加重，不改数据。「…」那颗是占位，不可点。
- 货架是 HTML，不进 SVG：`SHELF` 里的域名是结构常量（与 `STORES` / `CLOUDS` 同性质），每条都实测过；`hosts` 里写 `null` 的端位渲染成 `—`，不生成 `<a>`。选中联动用 `data-entry` 定位 + `scrollIntoView({ block: 'nearest' })`，jsdom 里该方法不存在，靠可选链跳过。
- 颜色只用纸色系三个灰阶（`.band` / `.pill` / `.flow`），货架沿用同一套（`.shelfBand` 底色与 `.band` 一致），不新增色板；`overflow: visible` 让药丸阴影不被裁。

## 命令

```bash
npm run dev / build / lint / test / preview
```

`predev` / `prebuild` / `pretest` 仍会跑 `src/scripts/gen-versions.mjs`，它写的是 site 与 studio 的数据，与本端无关（生成器先落在 lite 的 package 脚本里，尚未迁走）。

## 部署

推 `lite/*` tag 触发 `.github/workflows/deploy-lite.yml`：构建静态站 → 上传 OSS 桶 `qtcloud-product-lite` → 刷新 CDN `lite.product.cloud.quanttide.com`。

## 约束

- **展示而非告知**：不加段落、不加结论句、不加优缺点评语；要表达关系就改位置、连线与箭头。测试里断言 `p` 元素为 0、无 `.sec/.role/.cloud/.pair` 类。
- **只画框架不画状态**：四朵云各治什么混乱、配方流转、客户与验收都是暂定表述，不进图；货架同理，只放地址，不放版本、阶段与排期。
- **零写操作**：节点只切图注与清单高亮，没有写接口；底栏两个标签是唯一的 `<button>`，唯一的外链是货架里指向各站的 https 地址（`target="_blank"` + `rel="noreferrer noopener"`）。
- 手机优先：窄屏一列读完；域名 `word-break: break-all`，不横向滚动。
