# 故事地图：怎么用

前置：故事文档已按活动 / 任务 / 故事三层组织。

## 看三层统计 `[AI]`

动作：`qtcloud-product story status --product <id>`

验证：活动数、任务数、故事数与 `requirement list` 的分组一致。

## 看地图 `[AI]`

动作：`qtcloud-product story map --product <id>`

验证：输出按活动分组、活动内按任务分列、任务下列故事。

## 导出渲染数据 `[AI]`

动作：`qtcloud-product story export --product <id>`

验证：`assets/data/products/<id>.json` 的 `activities / tasks / stories` 被重建；人工维护的 `title / tagline / designIdea / mvpLinePosition` 原样保留；`manifest.json` 含本产品，其他产品文件未被改动。

判据：导出只重建结构，不覆盖人工字段——若导出后发现标题被清空，说明有人用 `--title` 之类的旗标显式覆盖了它。

只想看不想写时用 `--stdout`。
