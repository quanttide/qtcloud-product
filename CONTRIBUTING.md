# CONTRIBUTING

## 文档写在哪里

判据两条：**读者是否需要知道 scope 存在**，以及**内容是否跨 scope**。

| 落在哪 | 放什么 | 不放什么 |
|---|---|---|
| 仓根 `docs/` | 产品层：产品是什么、要解决的判断、跨 scope 的边界与决策、scope 索引 | 某个 scope 的命令签名、操作步骤、实现约束 |
| `src/<scope>/docs/` | 该 scope 的完整四分区：自己的用法、签名、实现与演进 | 跨 scope 的边界决策 |

按本仓习惯，每个 scope（`cli` / `site` / `lite` / `studio` / `provider`）各有独立文档，且内部一律按四分区组织：

| 分区 | 回答的问题 | 读者 | 不写什么 |
|---|---|---|---|
| `intro/` | 要不要这套？ | 做判断的人 | 字段名、命令、判据形态 |
| `user-guide/` | 照着做什么？ | 要动手的人与 AI | 为什么这么设计 |
| `api-references/` | 怎么调用？ | 查签名的人与脚本 | 设计取舍与背景 |
| `dev-guide/` | 为什么这样设计？ | 维护这套东西的人 | 操作步骤与命令清单 |

具体判例：`release` 域的命令签名、操作步骤、四动词取舍都归 `src/cli/docs/`；仓根只留 `docs/intro/release.md`，讲为什么要两级审、产品云与 DevOps 云各保证哪一段——那一条跨了两个 scope，任何单个 scope 都不该独占。

规范正本见 [docs/README.md](docs/README.md)，各 scope 文档的索引见其自身 README。

## 三条硬纪律

**互不复述。** 同一件事只有一个正本，其余位置换成链接。两份正本并存，迟早打架。

**成稿不夹提问。** 交付正文里不出现「待你定」「两个方案你选」。

**覆盖前先认领原稿要点。** 改写或拆分旧文档前，先把原文逐节列成清单、一条条认领到新稿的哪一节；做这一步之前不要动手覆盖。

## 提交

- 前缀 `feat / fix / docs / refactor / chore`，描述用中文
- 变更同时更新 `CHANGELOG.md`；`CHANGELOG` 是史实，旧条目里的旧口径不回去改
- 命令改名或增删时同批改签名、`user-guide` 引用与命令总表，并在参考里留「旧 → 新」迁移表
- 导航同批登记：`docs/myst.yml` 的 `toc`（主文档）与各 scope README 的入口列表
- 判断当前设计，只认 `src/cli/docs/dev-guide/release.md` 的「设计变更记录」最后一行，不读散落各处的旧表述

## 目录速览

- `src/cli/` — CLI（Rust）
- `src/studio/` — Studio（Flutter，只渲染）
- `src/provider/` — 只读数据服务（Go）
- `src/site/`、`src/lite/` — 官网（店招）与餐厅端
- `docs/` — 产品文档（主文档）
- `docs/stories/` — 用户故事事实源
- `assets/data/` — 种子数据（CLI 加工、Studio 渲染）

## 版本号

产品级版本在主仓 `VERSION`，判据与分期见 [docs/dev-guide/versions.md](docs/dev-guide/versions.md)。
