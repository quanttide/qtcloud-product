# 发布操作指南（user-guide）

## 0. 这份文档的边界

- **起点**：GitHub Release 已经存在——下载地址公开、校验和可对、命名稳定。
- **终点**：应用商店里这一版**可以下载**。
- **这一段由 DevOps 云保证**：把制品搬进各商店、跑上传与晋升、保证链路可用。本文档只管产品云在这一段要做对的事——策略、材料、计划、验收。
- **不属于本文档**：从代码到 Release 的构建与发布；`snapcraft` 上传、晋升执行、门禁脚本与 CI。
- 标记：`[AI]` 可独立执行；`[人]` 只由人执行——在工作台点，或在终端敲命令，两者等价。命令的签名、输出与退出码见 [api-references/release.md](../api-references/release.md)。
- 形态是 Terraform 那套：**先看计划，再执行计划**。四条命令 `validate` / `plan` / `show` / `apply`，只有 `apply` 有副作用且只能人执行。

## 1. 验配置与材料 `[AI]`

前置：上游告知本次制品为 `vX.Y.Z`。

动作：`qtcloud-product release validate -v vX.Y.Z`，缺省全跑三个 scope；只想看一段时加 `--scope artifact`（起点）、`policy`（策略）、`materials`（商店呈现）。

验证：全部 `pass` 或带理由的 `skip`；退出码 `0`。

判据：`skip` 没有理由就算 `fail`。材料这一档里，每张截图要能说出出处、声明与实际打包级别逐字一致。

## 2. 备策略 `[AI]`

动作：写这一版的发布策略并用 `--scope policy` 验；策略里只有产品决定——发哪些渠道、哪个每次发、哪个只里程碑、哪一步要人等。

```yaml
release: v0.3.0
channels:
  snap: { upload: edge, promote: { stable: manual } }
  flatpark: { when: milestone, submit: manual }
```

判据：策略只写「要什么」，不写「怎么做」；执行方式由 DevOps 云的流水线决定。

## 3. 出计划 `[AI]`

动作：`qtcloud-product release plan -v vX.Y.Z -out plan.json`

验证：计划里每个渠道给出 `from` → `to` 与 `action`（`handoff` / `promote` / `pin` / `no-op`）；`gates[]` 是逐项门禁结论；`manual[]` 列出要人点头的项；`artifact.sha256` 就是这次要发的那些字节。

判据：**没有计划不许执行**。凡要动渠道，先有这份文件；它同时是给人审的凭证。

## 4. 执行计划 `[人]`

动作：审过 `plan.json` 之后，由人执行 `qtcloud-product release apply plan.json`（或在工作台上做同一个动作）。

验证：返回 `handoff_id`、各渠道 `from` / `to` / `expected_state`；签核记录里落下了计划文件哈希、制品 digest、渠道变更、操作人与时间。

判据：`apply` 执行前会比对计划里的 `artifact.sha256` 与当前制品——不一致说明制品被重发覆盖过，命令拒绝执行（退出码 `3`），要求重新 `plan`。AI 不得执行 `apply`：它只能生成计划文件；自动化身份调用会被守卫拒绝（退出码 `4`），而人从任一入口执行都算数。

## 5. 看现状 `[AI]`

动作：`qtcloud-product release show -v vX.Y.Z`

验证：`channels` 段每渠道 `channel / revision / state`，状态沿 `intake → handed-off → uploading → in-store → downloadable` 推进；`inbox` 段列出等人点头的项；`drift` 段列出各渠道落后多少。

判据：`in-store` 不等于发出去——商店里有这版本和用户能下到它是两件事。只有 `downloadable` 算这一渠道完成，`show` 的退出码据此判定。

## 6. 被打回与落后

- **打回**：reviewer 说的话由 AI 翻成两样东西——一条新的 `validate` 检查项，或材料的一处修订；改完从第 1 节重来，不动策略。
- **落后**：`show --section drift` 看差多少。补发或回退是一次新的 `plan`（渠道 `from` → `to`、`action: pin`），然后由人 `apply`。方向必须显式写进计划，不按版本高低猜。

## 7. 检查项的归属

- **制品硬门槛**（Release 存在且地址公开、校验和一致、命名稳定）：由 DevOps 云保证，产品云在 `validate --scope artifact` 认下。
- **元数据与沙盒**（metainfo 五项、id 一致、打包级别诚实、权限逐项有理由、confinement 先 strict）：产品云在 `--scope materials` 备齐。
- **功能可达**（四步自测、重启后设置持久化、可从上一版平滑升级）：产品云备结论，DevOps 云执行时复跑。

判据：三态 `pass / fail / skip`，`skip` 必须带原因；`fail` 阻断，不静默跳过。

## 8. AI 操作边界

| 动作 | AI |
|---|---|
| `validate`（三个 scope）、`plan`（含 `-out`）、`show` | 可执行 |
| 起草策略、起草计划、起草材料 | 可执行 |
| `apply`（含 `apply plan.json`） | 不做，只能人等 |

没有 `--force`、`--yes`、`-auto-approve`，也不会有。

## 9. 走通的判据

不看周报：连续三次里程碑提交都没有出现新的打回理由，说明材料与检查项已经把人工审的套路吃下来了。在那之前，每一次打回都要变成 `validate` 的一条检查。
