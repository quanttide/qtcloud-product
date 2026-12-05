# `requirement` 命令参考

用户故事的增删改查与统计。事实源是用户故事文档。

## `requirement list`

```text
qtcloud-product requirement list
```

列出全部用户故事，按活动与任务分组打印。

## `requirement show <id>`

```text
qtcloud-product requirement show <id>
```

`<id>` 可取故事 id（文件名）或标题。输出 frontmatter 与正文。

## `requirement add`

```text
qtcloud-product requirement add --title <标题>
        [--activity <活动目录名>]   # 缺省 user_story
        [--task <任务标题>]
        [--phase mvp|future]        # 缺省 mvp
        [--status todo|inProgress|done]   # 缺省 todo
```

写一份新的用户故事文档到 `<故事根>/<activity>/`。`--title` 必填。

## `requirement edit <id>`

```text
qtcloud-product requirement edit <id>
        [--title ...] [--activity ...] [--task ...] [--phase ...] [--status ...]
```

只改给出的字段，其余保留。

## `requirement remove <id>`

```text
qtcloud-product requirement remove <id>
```

删除对应故事文档。

## `requirement status`

```text
qtcloud-product requirement status
```

按活动聚合的故事数量与状态统计。

## 数据格式

用户故事文档是 Markdown + YAML frontmatter：

```markdown
---
title: 编辑用户故事
activity: user_story
task: 细化用户故事
phase: mvp        # mvp | future
status: done      # todo | inProgress | done
---

作为产品经理，我希望能够编辑用户故事的标题与描述，以便维护需求的最新状态。
```

frontmatter 用简化键值解析（不引入通用 YAML 解析），支持的值有限且固定。无 frontmatter 的旧文档兼容：id 取文件名、标题取首个 `# ` 标题。

故事文档根：`docs/stories/<产品id>/<活动>/`；`qtcloud-product` 兼容历史路径 `docs/dev-guide/prd/stories/stories/`。
