# API 与数据契约

## 端点

全部只读、公开，无版本前缀。

| 方法 | 路径 | 说明 | 响应 |
|---|---|---|---|
| GET | `/manifest` | 产品清单 | 200 JSON |
| GET | `/products` | 全部产品完整文档 | 200 JSON 数组 |
| GET | `/products/{name}` | 单个产品完整文档 | 200 JSON |
| GET | `/health` | 健康检查 | 200 |

错误码：`404` 数据不存在；`500` 存储异常或数据损坏。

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
