# 数据契约

工作台自己不定义数据契约：它读的是服务端输出的产品文档，模型与字段的正本在 [服务端 api-references](../../../provider/docs/api-references/index.md)。

## 它怎么读

两种来源，模型相同：

| 来源 | 场景 | 入口 |
|---|---|---|
| 本地资产 `assets/data/` | 开发与离线 | `lib/data/seed_loader.dart` 读 `assets/data/manifest.json` + `products/<id>.json` |
| 服务端 HTTP | 线上 | 先 `GET /manifest`，再逐个 `GET /products/{name}` |

判据：两条路径解析同一套模型（`lib/models/`），换数据源不改模型——这是当初把加载层单独抽出来的原因。

## 模型

`Product` / `StoryMap` / `UserActivity` / `UserTask` / `UserStory`，字段与校验规则见服务端 [api-references](../../../provider/docs/api-references/index.md)。
