# 发布操作指南（user-guide）

## 0. 这份文档的边界

- **起点**：GitHub Release 已经存在——下载地址公开、校验和可对、命名稳定。
- **终点**：应用商店里这一版**可以下载**。
- **这一段由 DevOps 云保证**：把制品搬进各商店、跑上传与晋升、保证链路可用。本文档只管产品云在这一段里要做对的事——发布策略、商店呈现、审核配合，以及给 DevOps 云的交接与验收。
- **不属于本文档**：从代码到 Release 的构建与发布；`snapcraft` 上传、晋升执行、门禁脚本与 CI 本身的实现——那些是 DevOps 云的内部工序，产品云只认结果。
- 标记：`[AI]` 可独立执行；`[人]` 只由人按回车，AI 负责起草与检查。
- 命令的参数、输出字段与退出码见 [api-references/cli/release.md](../api-references/cli/release.md)。整套只有五条命令：`check`、`ship`、`status`、`confirm`、`verify`。

## 1. 认下起点 `[AI]`

前置：上游告知本次制品为 `vX.Y.Z`。

动作：`qtcloud-product release check vX.Y.Z --scope artifact`

验证：三项全绿——下载地址不带登录、校验和与制品一致、文件名符合历史模式。

判据：这三项不是产品云造出来的，是产品云要认的。任一不满足就退回上游，不进这一段——起点没认下来，后面所有动作都是空的。

## 2. 定这一版怎么发 `[AI]`

前置：起点已认下。

动作：写这一版的发布策略，然后用 `qtcloud-product release check vX.Y.Z --scope policy` 校验，并在输出里确认合并后的生效结果。

```yaml
release: v0.3.0
channels:
  snap: { upload: edge, promote: { stable: manual } }
  flatpark: { when: milestone, submit: manual }
```

判据：这里的每一项都是产品决定——发哪些渠道、哪个渠道每次发、哪个只在里程碑、哪一步必须人等。执行方式不写在这份策略里。

## 3. 备齐产品层材料 `[AI]`

前置：策略已定。

动作：把这一版在商店里要露出的东西备齐——AppStream metainfo 五项（id / name / summary / license / description，reverse-DNS id 与上游沿用同一个）、条目文案、截图与来源、权限与打包级别的诚实声明、四步自测结论（构建 → 安装 → 启动 → 主功能跑通）与「测了什么、没测什么」；然后 `qtcloud-product release check vX.Y.Z --scope materials`。

验证：全 pass；每张截图能说出出处；声明与实际打包级别逐字一致；`skip` 必须带理由。

判据：文案只有一份来源（metainfo），`snapcraft.yaml` 从它生成，不手写第二份——两处描述漂移是这一节唯一要防的死法。

## 4. 交接给 DevOps 云 `[AI]`

前置：`check vX.Y.Z`（全 scope）无 fail。

动作：`qtcloud-product release ship vX.Y.Z`；只交一个渠道时加 `--channel`。

验证：返回 `handoff_id`、目标渠道清单、每个渠道的 `expected_state`。

判据：交接完成后产品云不再手工碰上传与晋升命令；此后一切以 DevOps 云回报的商店状态为准，不从本地日志猜。同一版本重复交接返回原 `handoff_id`，不必担心重复下单。

## 5. 读商店侧状态 `[AI]`

动作：`qtcloud-product release status vX.Y.Z`

验证：`channels` 段每渠道给出 `channel / revision / state`，状态沿 `intake → handed-off → uploading → in-store → downloadable` 推进；同一命令的 `inbox` 段列出等人按回车的事，`drift` 段列出各渠道落后多少。

判据：`in-store` 不等于发出去——商店里有这个版本，和用户能下载到它，是两件事。只有 `downloadable` 才算这一渠道完成。

## 6. 人工卡点 `[人]`

前置：`status --section inbox` 里有待办，记下它的 `id`。

动作：`qtcloud-product release confirm <item-id>`；慢通道的提交要带 `--body-file`。

| 待办类型 | 做什么 | 附件 |
|---|---|---|
| `approve` | 候选版推成正式版 | `--note` 写明判断依据 |
| `submit` | 慢通道里程碑提交 | `--body-file` 必填，四项缺一不可：下载地址、权限及理由、测了什么没测什么、截图来源 |

判据：AI 只能起草正文写进 `--body-file`，不能执行 `confirm`；非交互或自动化身份调用会被守卫拒绝（退出码 4），没有绕过开关。**先拿 id 再确认**，这条约束就是为了挡掉「凭记忆发一版」。

## 7. 验收终点 `[AI]`

动作：`qtcloud-product release verify vX.Y.Z`

验证两件事——快通道：对应 channel 的 `revision` 等于本次制品、安装后版本自报一致；慢通道：商店条目可安装、启动后主功能可跑（以自测报告与 reviewer 结论为准）。

判据：两处都能「下载并运行」，`downloadable` 为真，这一版才算公开可下载。只上传未验收，按没发处理。

## 8. 被打回与落后

- **打回**：reviewer 说的话由 AI 翻成两样东西——一条新的检查规则，或材料的一处修订；改完回到第 3 节，不重开新一轮策略。
- **落后**：`status --section drift` 看差多少。补发是产品决定，由人执行 `ship vX.Y.Z --channel <ch>`；回退钉版由人执行 `ship <ch> --to-version <v> --pin --reason <text>`，方向必须显式写，不按版本高低猜。不要指望流水线自己追平。

## 9. 检查项的归属

- **制品硬门槛**（Release 存在且地址公开、校验和一致、命名稳定、上传后无 error）：由 DevOps 云保证，产品云只在第 1 节认下起点。
- **元数据与沙盒**（metainfo 五项、id 一致、打包级别诚实、权限逐项有理由、confinement 先 strict）：产品云在第 3 节备齐。
- **功能可达**（四步自测、重启后设置持久化、可从上一版平滑升级）：产品云在第 3 节备结论，DevOps 云在执行时复跑。

判据：三态 `pass / fail / skip`，`skip` 必须带原因；`fail` 阻断发布，不静默跳过。

## 10. AI 操作边界

| 动作 | AI |
|---|---|
| `check`（三种 scope）、`status`、`verify`、`ship`（前进） | 可执行 |
| 起草慢通道正文、起草晋升说明 | 可执行 |
| `confirm`（含 approve 与 submit）、`ship --pin`（回退） | 只起草，人等 |
| 需要向人解释信任的那类申请沟通 | 不参与 |

## 11. 走通的判据

不看周报：连续三次慢通道提交都没有出现新的打回理由，说明材料准备与检查项已经把人工审的套路吃下来了。在那之前，每一次打回都要变成第 3 节的一条检查。
