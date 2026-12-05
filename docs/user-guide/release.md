# 发布操作指南（user-guide）

## 0. 这份文档的边界

- **起点**：GitHub Release 已经存在——下载地址公开、校验和可对、命名稳定。
- **终点**：应用商店里这一版**可以下载**。
- **这一段由 DevOps 云保证**：把制品搬进各商店、跑上传与晋升、保证链路可用。本文档只管产品云在这一段里要做对的事——发布策略、商店呈现、审核配合，以及给 DevOps 云的交接与验收。
- **不属于本文档**：从代码到 Release 的构建与发布；snapcraft 上传、门禁脚本执行、CI 流水线本身的实现——那些是 DevOps 云的内部工序，产品云只认结果。
- 标记：`[AI]` 可独立执行；`[人]` 只由人按回车，AI 负责起草与检查。
- 每条命令的参数、输出字段与退出码见 [api-references/cli/release.md](../api-references/cli/release.md)。

## 1. 认下起点 `[AI]`

前置：上游告知本次制品为 `vX.Y.Z`。

动作：`qtcloud-product release intake vX.Y.Z`

验证：输出三项且全绿——下载地址不带登录、校验和与制品一致、文件名符合历史模式。

判据：这三项不是产品云造出来的，是产品云要认的。任一不满足就退回上游，不进这一段——起点没认下来，后面所有动作都是空的。

## 2. 定这一版怎么发 `[AI]`

前置：起点已认下。

动作：写这一版的发布策略，作为交接给 DevOps 云的依据。

```yaml
release: v0.3.0
channels:
  snap: { upload: edge, promote: { stable: manual } }
  flatpark: { when: milestone, submit: manual }
```

验证：`qtcloud-product release plan lint vX.Y.Z` 退出码 0。

判据：这里的每一项都是产品决定——发哪些渠道、哪个渠道每次发、哪个只在里程碑、哪一步必须人等。执行方式不写在这份策略里。

## 3. 备齐产品层材料 `[AI]`

前置：策略已定。

动作：把这一版在商店里要露出的东西备齐——AppStream metainfo 五项（id / name / summary / license / description，reverse-DNS id 与上游沿用同一个）、条目文案、截图与来源、权限与打包级别的诚实声明、四步自测结论（构建 → 安装 → 启动 → 主功能跑通）与「测了什么、没测什么」。

验证：`qtcloud-product release manifest check vX.Y.Z` 全 pass；每张截图都能说出出处；声明与实际打包级别逐字一致。

判据：文案只有一份来源（metainfo），`snapcraft.yaml` 从它生成，不手写第二份——两处描述漂移是这一节唯一要防的死法。

## 4. 交接给 DevOps 云 `[AI]`

前置：策略与材料都过了验证。

动作：`qtcloud-product release handoff vX.Y.Z --to qtcloud-devops`

验证：返回交接单号、目标渠道清单、以及每个渠道期望到达的状态。

判据：交接完成后产品云不再手工碰上传与晋升命令；此后一切以 DevOps 云回报的商店状态为准，不从本地日志猜。

## 5. 读商店侧状态 `[AI]`

动作：`qtcloud-product release status vX.Y.Z`

验证：每个渠道给出 `channel / revision / state`，状态沿这条线推进：`intake → handed-off → uploading → in-store → downloadable`。

判据：`in-store` 不等于发出去——商店里有这个版本，和用户能下载到它，是两件事。只有 `downloadable` 才算这一渠道完成。

## 6. 人工卡点 `[人]`

- **慢通道的里程碑提交**：AI 起草提交正文，必须写清四项——下载地址、申请的权限及理由、测了什么没测什么、截图来源；人审过再提交。
- **候选版推成正式版**：AI 跑完全部门禁并起草说明，由人执行 `qtcloud-product release approve vX.Y.Z --channel <channel>`。

动作：`qtcloud-product release inbox` 列出所有等人按回车的事，每条带渠道、目标版本、卡住原因、可执行命令。

判据：AI 在任何情况下不执行 `approve`，也不替人提交慢通道。正文缺任一必填项时，草稿应当报错而不是生成。

## 7. 验收终点 `[AI]`

动作：`qtcloud-product release verify vX.Y.Z`

验证两件事——快通道：对应 channel 的 revision 等于本次制品，安装后版本号自报一致；慢通道：商店条目可安装、启动后主功能可跑（以自测报告与 reviewer 结论为准）。

判据：两处都能「下载并运行」，这一版才算公开可下载。只上传未验收，按没发处理。

## 8. 被打回与落后

- **打回**：reviewer 说的话由 AI 翻成两样东西——一条新的门禁规则，或材料的一处修订；改完回到第 3 节，不重开新一轮策略。
- **落后**：`qtcloud-product release drift` 列出各渠道当前版本与目标的差。补发是产品决定，由人执行；不要指望流水线自己追平。

## 9. 门禁的归属

- **制品硬门槛**（Release 存在且地址公开、校验和一致、命名稳定、上传后无 error）：由 DevOps 云保证，产品云只在第 1 节认下起点。
- **元数据与沙盒**（metainfo 五项、id 一致、打包级别诚实、权限逐项有理由、confinement 先 strict）：产品云在第 3 节备齐。
- **功能可达**（四步自测、重启后设置持久化、可从上一版平滑升级）：产品云在第 3 节备结论，DevOps 云在执行时复跑。

判据：`pass / fail / skip` 三态，`skip` 必须带原因；`fail` 阻断发布，不静默跳过。

## 10. AI 操作边界

| 动作 | AI |
|---|---|
| 认起点、lint 策略、备材料、交接、读状态、验收 | 可执行 |
| 起草慢通道提交正文、起草晋升说明 | 可执行 |
| 慢通道正式提交、`approve`、补发、回退钉版 | 只起草，人等 |
| 需要向人解释信任的那类申请沟通 | 不参与 |

## 11. 走通的判据

不看周报：连续三次慢通道提交都没有出现新的打回理由，说明材料准备与门禁已经把人工审的套路吃下来了。在那之前，每一次打回都要变成第 3 节的一条检查。
