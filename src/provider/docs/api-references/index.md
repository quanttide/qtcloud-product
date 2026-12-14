# API 与数据契约

## 端点

公开，无版本前缀。产品数据只读；签核动作是唯一会写入的一类请求。

| 方法 | 路径 | 说明 | 响应 |
|---|---|---|---|
| GET | `/manifest` | 产品清单 | 200 JSON |
| GET | `/products` | 全部产品完整文档 | 200 JSON 数组 |
| GET | `/products/{name}` | 单个产品完整文档 | 200 JSON |
| GET | `/releases/current` | 当前发布状态（对齐 `assets/data/release.json`） | 200 JSON |
| GET | `/releases/signoffs` | 全部签核记录，按时间倒序 | 200 JSON 数组 |
| POST | `/releases/signoffs` | 受理批准或打回，写一条签核记录 | 201 记录 |
| GET | `/healthz` | 健康检查 | 200 |

错误码：`400` 请求校验不过；`404` 数据不存在；`409` 该版本已有裁决（响应带 `existing`）；`500` 存储异常或数据损坏。

## 签核动作

`POST /releases/signoffs` 请求体：

```json
{"version": "0.1.0-beta.6", "action": "approve", "actor": "郭", "basis": "三站 200"}
```

- `version` 必填，字母数字开头，允许 `.` `-`，≤ 64 字符
- `action` 只能是 `approve`（批准）或 `reject`（打回）
- `actor` 必填：签核记录要回答「谁批的」。**当前无身份校验，署名自报**
- `basis` 打回必填：没有依据的打回等于把责任扔回给下一个人
- `at` 与 `id` 由服务端生成（时间是服务端时间，不信客户端时钟）

同一版本只留一条裁决：该版本已有记录时返回 `409` 并带回 `existing`，两票不会并存。记录落在 `signoffs/<id>.json`，`id` 形如 `20261206T090000Z-0.1.0-beta.6-approve`。

## 对象布局

```
manifest.json            产品清单（CLI 加工，CI 同步）
products/<name>.json     产品档案（CLI 加工，CI 同步）
release.json             发布状态（gen-versions.mjs 生成，CI 同步）
signoffs/<id>.json       签核记录（provider 写入，是 service 唯一会写的对象）
```

## 数据契约

与工作台的数据模型一一对齐：

| 模型 | 字段 |
|---|---|
| `Product` | `id`（=name）、`name`、`title`、`tagline`、`designIdea`、`storyMap` |
| `StoryMap` | `id`、`name`、`mvpLinePosition`（0.0–1.0）、`activities` |
| `UserActivity` | `id`、`title`、`order`、`color?`、`tasks` |
| `UserTask` | `id`、`title`、`activityId`、`order`、`stories` |
| `UserStory` | `id`、`title`、`taskId`、`phase`（mvp/future）、`status`（todo/inProgress/done）、`description?` |

## 校验规则

- `name` 为小写短横线命名（`qtcloud-devops` 式），`id` 必须与 `name` 一致
- `phase` / `status` 为枚举；`task.activityId`、`story.taskId` 必须与父级一致（关系错乱会让工作台分组错位）
- `mvpLinePosition` ∈ [0,1]
- 规模上限：单文件 ≤ 1 MB、故事 ≤ 4096 条

响应前整树校验，结构错乱直接拒绝而不是带病输出。

## 客户端加载顺序

先 `GET /manifest` 取清单，再逐个 `GET /products/{name}`——与本地资产加载完全同构，切换数据源不改模型。
