# 需求梳理：怎么用

前置：故事文档根存在（`docs/stories/<产品id>/`；`qtcloud-product` 兼容历史路径）。

## 记一条需求 `[AI]`

动作：`qtcloud-product requirement add --title "<用户要什么>" --activity user_story --phase mvp`

验证：`requirement list` 里出现它，frontmatter 的 `title / activity / task / phase / status` 与给的一致。

判据：标题要写成「用户要什么」，不是「实现什么」——这是需求评审会挡回来的第一件事。

## 改一条需求 `[AI]`

动作：`requirement edit <id> --phase future`（只改给出的字段）

验证：`requirement show <id>` 里 `phase` 变了，其余字段与正文没动。

## 看一眼全局 `[AI]`

动作：`requirement status`

验证：按活动聚合的计数与 `list` 的条目数对得上。

判据：计数对不上说明有故事落在了别处（历史路径回退），先查故事文档根再改数据。

## 删除 `[AI]`

动作：`requirement remove <id>`

判据：删除只删文档，不动 `assets/data/` 里的渲染数据——那要重新 `story export` 才会反映。
