# `roadmap` 命令参考

按发布阶段分组用户故事，生成版本计划。

## `roadmap status`

版本计划状态：按 `phase` 统计故事分布。

## `roadmap plan [--output <path>]`

```text
qtcloud-product roadmap plan [--output docs/dev-guide/prd/stories/roadmaps/README.md]
```

按 `phase` 分组生成计划文档；不给 `--output` 时只打印到 stdout。

## 版本分类

`phase` 字段决定归属：`mvp`（当前版本，MVP 发布线内）、`future`（未来迭代）。
