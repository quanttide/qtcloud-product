# AGENTS.md

## 种子数据约定

产品档案（用户故事地图等）位于仓根 `assets/data/`，是 provider 与工作台之外的演示数据源。**每个产品一个 JSON 文件，便于单独修改**：

```
assets/data/
├── manifest.json               # 产品清单（products: [产品唯一命名...]）
└── products/
    ├── qtcloud-devops.json     # 量潮DevOps云
    ├── qtcloud-product.json    # 量潮产品云
    ├── qtcloud-code.json       # 量潮编程云
    ├── qtcloud.json            # 量潮云
    ├── qtcloud-secret.json     # 量潮机密云
    └── qthealth.json           # 量潮健康
```

- 文件名为产品的唯一命名（`qtcloud-devops` 等），用于 URL 与识别场景；文件内 `title` 字段为前台展示标题（量潮DevOps云 等）。
- **CLI 负责加工种子数据**：`story export` 生成、校验、更新 `assets/data/` 下的数据文件（新增/删除产品时同步更新 `manifest.json`）。
- **Provider 只负责服务**：`src/provider` 以只读 API 服务种子数据（`/manifest`、`/products`、`/products/{name}`），
  数据契约见 `src/provider/docs/api-references/index.md`；本地开发用 `DATA_DIR=../../assets/data` 直读本目录。
- **产品档案归工作台**：`src/studio/assets/data/product/` 存六份真实业务数据（清单、结构、需求、原型、计划、发布轨道），
  原在 lite，随 lite 归位成餐厅端一并迁来；`src/studio/assets/data/release.json` 是发布现状快照，
  由 `src/scripts/gen-versions.mjs` 从 `assets/data/product/release.json` 与各 scope 版本文件生成，不内嵌数据、不修改数据。
- **lite 不持数据**：`src/lite` 只讲架构（端位、门店与厨房、配方流转），不打包清单、版本、原型与排期。

## 文档

文档分两层，判据与写法见 [CONTRIBUTING.md](CONTRIBUTING.md) 的「文档写在哪里」：

- **产品层**：仓根 `docs/`（规范正本 `docs/README.md`）——产品是什么、跨 scope 的边界与决策
- **scope 层**：`src/<scope>/docs/`，各 scope 四分区（intro / user-guide / api-references / dev-guide）
  - CLI：[src/cli/docs/README.md](src/cli/docs/README.md)

判断当前命令集与设计，只认 `src/cli/docs/dev-guide/release.md` 的「设计变更记录」最后一行。

## 目录结构

- `assets/data/` — 跨 scope 的产品档案（JSON，CLI 加工，provider 服务）
- `src/studio/assets/data/` — 工作台渲染数据：`release.json`（生成器加工）、`product/`（六份真实业务数据，lite 迁来）
- `src/studio/assets/prototype/` — 原型页（随 studio 发布，产品详情里点开）
- `src/{cli,studio,provider,lite,site}/docs/` — 各 scope 的文档，一律按 intro / user-guide / api-references / dev-guide 四分区
- `docs/` — 产品文档（MyST Markdown，发布到 GitHub Pages）
- `src/studio/` — QtCloud Studio（Flutter 工作台，渲染发布现状）
- `src/provider/` — QtCloud Provider（Go 服务端，只读服务 `assets/data/`，结构对齐 qtcloud-secret）
- `src/site/` — 站点（React + Vite 静态站，脚手架对齐 qtclass-site，`site/*` tag 部署）
- `src/lite/` — 餐厅端（React + Vite，一页产品架构说明，`lite/*` tag 部署）
- `examples/` — 示例与工具脚本
