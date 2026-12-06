# 数据契约

工作台自己不定义数据契约。它读的每一个字段都有上游：

| 字段 | 正本 |
|---|---|
| 站（渠道）与状态、备注 | `src/lite/src/data/release.json` |
| 组件版本与阶段 | `VERSION` 与各 scope 的版本文件，口径写在 `src/scripts/gen-versions.mjs` 的 `STAGE_NOTE` |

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
| `Station` | `no`（发布序号）/ `name` / `state`（`done` 已发、`pending` 未发）/ `at`（发版月-日，未发为空） |
| `Component` | `name` / `scope` / `ver` / `stage`（1 设计 / 2 实现 / 3 验收 / 4 上线）/ `note`（阶段依据） |
| `ReleaseOverview` | `product`（产品级版本）/ `stationsUpdatedAt` / `stations` / `stationsNote` / `components` |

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
