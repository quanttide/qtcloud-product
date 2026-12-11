# 量潮产品云 Lite

量潮产品云餐厅端（lite），React + Vite + TypeScript。给员工和客户的 C 端：两幅关系图讲清两层关系与产品之内的分工，下面一条货架把两层里每个主体的 `site` / `docs` / `lite` / `studio` 四个端位地址一次给全；不摆厨房的版本、图纸与排期。定位见 [docs/intro/index.md](docs/intro/index.md)。

## 开发

```bash
npm install
npm run dev      # 本地预览
npm run build    # tsc + vite 构建
npm run lint
npm test
npm run preview
```

`npm run build` 的 `prebuild` 会先跑 `src/scripts/gen-versions.mjs`：组件版本写 site 与 studio 两处，发布轨道读 `src/studio/assets/data/product/release.json`。lite 自己不持数据。

## 结构

```
src/
├── App.tsx          # 两幅关系图加一条货架（内容与数据都在这一份里）
├── App.css / index.css
├── main.tsx         # 入口文件
└── vite-env.d.ts    # Vite 类型声明
```

## 部署

`.github/workflows/deploy-lite.yml`：推送 `lite/*` tag（如 `lite/v0.1.0`，由 `qtcloud-devops release publish` 创建）时构建静态站，上传 OSS 桶 `qtcloud-product-lite` 并刷新 CDN `lite.product.cloud.quanttide.com`。已上线：<https://lite.product.cloud.quanttide.com>。
