# 改内容与发版

## 本地预览 `[AI]`

前置：Node 工具链。

```bash
cd src/site
npm install
npm run dev
```

验证：首屏能打开，四类入口都点得到（尚未接入时先按占位）。

判据：页面上的每句话都应该能归到「这是什么」或「去哪」两类，归不进去的删掉。

## 改内容 `[AI]`

动作：页面内容就是文案本身，改 `src/App.tsx` 与组件；新增入口时同步在 [入口与地址](../api-references/index.md) 里登记。

验证：`npm run build` 通过；`npm test` 绿。

判据：文案改动不需要动数据层——官网不读服务端实时数据。

## 发版 `[AI]`

推 `site/*` tag 触发 `.github/workflows/deploy-site.yml`：构建 → 上传 OSS 桶 `qtcloud-product-site` → 刷新 CDN `product.cloud.quanttide.com`。

验证：CDN 域名能打开，四类入口链接可达。

判据：**桶与子域尚未开通**，首发前先在 `manifests/terraform` 补站点桶与 CDN。
