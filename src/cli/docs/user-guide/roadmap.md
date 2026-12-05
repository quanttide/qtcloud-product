# 版本计划：怎么用

前置：故事的 `phase` 已标好（`mvp` 或 `future`）。

## 看分布 `[AI]`

动作：`qtcloud-product roadmap status`

验证：`mvp` 与 `future` 的计数之和等于故事总数。

## 生成计划 `[AI]`

动作：`qtcloud-product roadmap plan --output docs/dev-guide/prd/stories/roadmaps/README.md`

验证：生成文档里 MVP 线与未来迭代两段都在，条目与 `phase` 标注一致。

判据：`phase` 是版本归属的唯一依据——想调整版本，改故事文档而不是改生成的计划。
