# 数据契约

工作台自己不定义数据契约。它读的每一个字段都有上游：

| 字段 | 正本 |
|---|---|
| 站（渠道）与状态、备注 | `assets/data/product/release.json` |
| 组件版本与阶段 | `VERSION` 与各 scope 的版本文件，口径写在 `src/scripts/gen-versions.mjs` 的 `STAGE_NOTE`，生成到 `assets/data/product/versions.json` |
| 产品清单 | `assets/data/product/products.json` |
| 需求（画像 + 活动/任务/故事） | `assets/data/product/requirement.json` |
| 原型（版本 + 页清单 + 原型页） | `assets/data/product/prototype.json`，原型页在 `assets/prototype/` |
| 迭代计划快照 | `assets/data/product/plan.json` |

生成器把两者合成一份 `src/studio/assets/data/release.json`，工作台只解析与渲染。事实只有一处，工作台不加工、不缓存。

## 它怎么读

| 来源 | 场景 | 入口 |
|---|---|---|
| 本地资产 `assets/data/release.json` | 当前 | `lib/data/release_loader.dart` |
| 服务端 `GET /releases/current` | 服务端上线后 | 改 `release_loader` 的读取方式 |

判据：两条路径解析同一套模型（`lib/models/release_models.dart`），换数据源不改模型。

## 模型

| 模型 | 字段 |
|---|---|
| `Station` | `no`（发布序号）/ `name` / `state`（`done` 已发、`pending` 未发）/ `at`（发版月-日，未发为空）/ `url`（线上地址，有就给地址） |
| `Component` | `name` / `scope` / `ver` / `stage`（1 设计 / 2 实现 / 3 验收 / 4 上线）/ `note`（阶段依据） |
| `ReleaseOverview` | `product`（产品级版本）/ `stationsUpdatedAt` / `stations` / `stationsNote` / `components` |

产品档案那一屏另有一套模型（`lib/models/product_models.dart`，读 `lib/data/product_loader.dart`）：

| 模型 | 字段 |
|---|---|
| `ProductEntry` | `id` / `name` |
| `ProductVersions` / `ProductPart` | `product`（产品级版本）/ `parts`（`name` / `scope` / `ver` / `stage`），`verdict` 由阶段极值派生 |
| `StoryMap` / `Activity` / `TaskItem` | `portrait` / `activities`（`name` / `desc` / `tasks`（`name` / `stories`）），`verdict` 报活动/任务/故事数 |
| `PrototypeInfo` / `ProtoScreen` | `ver` / `preview`（原型页相对路径）/ `screens`（`name` / `view` / `url?`） |
| `PlanInfo` / `PlanPhase` | `updatedAt` / `phases`（`name` / `pri` / `note`）/ `pending` |
| `StationTrack` | `updatedAt` / `stations` / `note`，`verdict` 报已发与还差几站 |
| `ProductArchive` | 上面六份按产品 id 聚合；`hasStructure(id)` 只在产品云自己那一份为真 |

派生的两个判据写在模型里，不在页面里各算一遍：

- `pendingStations`：`state != done` 的站
- `offlineComponents`：`stage < 4` 的组件

## 动作契约（待接通）

工作台的写动作还没接服务端，现在不定义请求形状，只写清必须落下什么：

| 动作 | 要落下的记录 |
|---|---|
| 批准执行 | 哪份计划、计划文件哈希、制品 `sha256`、谁批的、什么时候、依据是什么 |
| 打回 | 同上，加打回理由（它会变成门禁里的新规则） |

判据：接口上线前，界面上不给可点的批准按钮——只落在界面上的批准不算发布记录。
