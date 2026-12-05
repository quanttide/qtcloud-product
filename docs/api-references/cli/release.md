# `qtcloud-product release` 命令行参考

产品云在这一段（GitHub Release 已存在 → 应用商店可下载）里的全部操作入口。它管**产品层**：认起点、定策略、备材料、交接、读商店状态、验收、记录人工动作。
它**不负责**上传、晋升执行、CI 与门禁脚本实现——那些在 `qtcloud-devops`。

```text
qtcloud-product release <subcommand> [args] [flags]
```

## 全局约定

### 全局选项

| 选项 | 说明 |
|---|---|
| `--json` | 输出机器可读 JSON，字段名与本文档一致；默认是人类可读文本 |
| `--dry-run` | 只算不动：不写交接单、不落审核记录、不改变状态 |
| `--repo <path>` | 指定应用仓；缺省用当前目录所属仓 |
| `--app <name>` | 指定应用名；缺省取 `<repo>/plans/*.yaml` 中唯一的 `app` |
| `--quiet` | 只输出结论行（`pass` / `fail` / `state`），供脚本判定 |

### 退出码

| 码 | 含义 |
|---|---|
| `0` | 成功，或全部检查通过 |
| `1` | 运行错误（认证失败、版本不存在、网络或服务不可用） |
| `2` | 用法错误（未知子命令、缺少必填参数、互斥选项） |
| `3` | 校验未通过：`intake` / `plan lint` / `manifest check` / `verify` 出现 `fail` |
| `4` | 守卫拒绝：本应由人执行的动作被非交互或自动化身份触发 |

### 身份与守卫

命令分两类：`[AI]` 与 `[人]`。标 `[人]` 的子命令（`approve`、`submit`、`resync`、`pin`）带执行守卫——非交互终端、或使用自动化令牌时一律退出 `4`，并提示「该动作需人工确认」。这不是可以绕过的选项，是产品边界。

### 版本号

所有子命令接受 `vX.Y.Z` 或 `latest`。`latest` 指该应用最近一个已发布的 GitHub Release。

---

## 1. `release intake`

认下起点：确认这个 Release 能不能作为这一段的开头。

```text
qtcloud-product release intake <version> [--json]
```

`[AI]`

**检查项**（三项全绿才进这一段）

| 项 | 判定 |
|---|---|
| `download_url` | 公开可达，不带登录、不带签名过期参数 |
| `checksum` | 发布页声明的校验和与制品实际校验和一致 |
| `naming` | 文件名符合该应用历史命名模式 |

**输出字段**：`version`、`artifact`（`name` / `bytes` / `sha256`）、`download_url`、`checks[]`（`id` / `state` / `detail`）。

**退出码**：全绿 `0`；有 `fail` 为 `3`。

```bash
$ qtcloud-product release intake v0.3.0 --quiet
pass
```

---

## 2. `release plan lint`

校验这一版的发布策略。

```text
qtcloud-product release plan lint [<version>] [--file <path>] [--json]
```

`[AI]`

**选项**

| 选项 | 说明 |
|---|---|
| `--file` | 策略文件路径；缺省 `plans/<app>.yaml` |
| `--strict` | 把 warning 当 error（CI 用） |

**输出字段**：`app`、`file`、`errors[]`、`warnings[]`，每条含 `path`、`code`、`message`。

**退出码**：无 error 为 `0`；有 error 为 `3`。

---

## 3. `release plan show`

回显生效策略——把 `defaults` 与本次 release 合并后的结果打出来，用来确认「实际会按什么执行」。

```text
qtcloud-product release plan show [<version>] [--json]
```

`[AI]`

**输出字段**：`app`、`release`、`defaults`、`channels`（合并后的每个渠道配置）、`effective`（合并来源逐项标注）。

---

## 4. `release manifest check`

产品层材料检查：商店里要露出的东西齐不齐、诚不诚实。

```text
qtcloud-product release manifest check <version> [--channel <snap|flatpark|all>] [--json]
```

`[AI]`

**检查分组**

| 组 | 内容 | 归属 |
|---|---|---|
| B | metainfo 五项齐全、reverse-DNS id 与上游一致、打包级别声明与实际一致、权限逐项有理由、confinement 先 strict | 产品云 |
| C | 四步自测结论、重启后设置持久化、可从上一版平滑升级 | 产品云备结论，DevOps 云执行时复跑 |

A 组（制品硬门槛）不在本命令范围内——它在 `handoff` 前已由 `intake` 认下，执行侧由 DevOps 云复跑。

**输出字段**：`items[]`，每项含 `code`、`group`、`state`（`pass` / `fail` / `skip`）、`reason`（`skip` 必填）、`hint`。

**退出码**：全部 `pass` 或带理由的 `skip` 为 `0`；任一 `fail` 为 `3`。

---

## 5. `release handoff`

把这一版交给 DevOps 云：自此刻起，制品进商店由它保证。

```text
qtcloud-product release handoff <version> --to qtcloud-devops
        [--channels snap,flatpark] [--dry-run] [--json]
```

`[AI]`

**选项**

| 选项 | 说明 |
|---|---|
| `--to` | 目标系统，目前仅 `qtcloud-devops` |
| `--channels` | 只交接部分渠道；缺省按策略全量 |
| `--dry-run` | 只打印交接单，不创建 |

**前置**：`intake` 已过、`plan lint` 无 error、`manifest check` 无 fail。任一不满足直接拒绝并指出缺哪一步。

**输出字段**：`handoff_id`、`channels[]`（`channel` / `expected_state`）、`created_at`。

**幂等**：同一 `version` 重复交接返回原 `handoff_id`，不产生第二张单；要改渠道先 `--channels` 重交并附 `--note`。

---

## 6. `release status`

读商店侧状态。数据来自 DevOps 云回报，不读本地日志。

```text
qtcloud-product release status [<version>] [--channel <name>] [--watch] [--json]
```

`[AI]`

**状态线**：`intake → handed-off → uploading → in-store → downloadable`

| 状态 | 含义 |
|---|---|
| `in-store` | 商店里已有这个版本，但未必对用户开放下载 |
| `downloadable` | 用户能下载到——这一渠道才算完成 |

**输出字段**：`version`、`channels[]`（`channel` / `revision` / `state` / `updated_at` / `detail`）。

`--watch` 持续输出变化行直到全部 `downloadable` 或收到中断；`--json` 下每行一条 JSON。

---

## 7. `release inbox`

列出所有等人按回车的事。

```text
qtcloud-product release inbox [--json] [--kind approve,submit]
```

`[AI]`（只读）

**输出字段**：`items[]`，每项含 `id`、`kind`（`approve` / `submit`）、`channel`、`version`、`reason`、`command`（可直接复制执行的那条命令）。

**判据**：一处未处理时该渠道状态为 `blocked-on-human`，且不会被其他渠道的推进掩盖。

---

## 8. `release approve`

把候选版推成正式版。只由人执行。

```text
qtcloud-product release approve <version> --channel <name> [--note <text>]
```

`[人]` — 带执行守卫

**前置**：该渠道当前处于候选状态，且门禁结论为全通过；`--note` 建议写明判断依据。

**输出**：`channel`、`from`、`to`、`approved_by`、`at`；写入审核记录。

**守卫行为**：非交互终端或自动化令牌调用时退出 `4`，不产生任何状态变更。

---

## 9. `release submit`

慢通道的正式提交（里程碑）。只由人执行。

```text
qtcloud-product release submit <version> --channel flatpark
        --body-file <path> [--dry-run]
```

`[人]` — 带执行守卫

**正文四项必填**

| 项 | 要求 |
|---|---|
| 下载地址 | 公开可达 |
| 权限与理由 | 逐项说明为什么需要 |
| 测试边界 | 测了什么、没测什么 |
| 截图来源 | 每张图能追溯出处 |

**校验**：`--dry-run` 缺任一必填项时报错并逐条指出，不生成草稿；AI 只能产草稿（`--dry-run` 输出），不能执行正式提交。

**输出**：`channel`、`pr_url`、`checks[]`。

---

## 10. `release verify`

验收终点：用户能不能在商店里下载到这一版。

```text
qtcloud-product release verify <version> [--channel <name>] [--json]
```

`[AI]`

| 渠道 | 判据 |
|---|---|
| 快通道 | 对应 channel 的 `revision` 等于本次制品；安装后版本自报一致 |
| 慢通道 | 商店条目可安装、启动后主功能可跑（以自测报告与 reviewer 结论为准） |

**输出字段**：`downloadable`（布尔）、`channels[]`（`channel` / `downloadable` / `evidence[]`）。

**退出码**：全部 `downloadable` 为 `0`；否则 `3`。只上传未验收，按没发处理。

---

## 11. `release drift`

列出各渠道当前版本与目标的差。

```text
qtcloud-product release drift [--json]
```

`[AI]`（只读）

**输出字段**：`rows[]`（`channel` / `current` / `expected` / `gap` / `policy`）。`policy: report` 表示只报告不自动补。

---

## 12. `release resync`

补发某个落后渠道。产品决定，人来执行。

```text
qtcloud-product release resync <channel> [--to <version>]
```

`[人]` — 带执行守卫

**默认**：`--to` 缺省取 plan 的期望版本。

**输出**：`channel`、`from`、`to`、`handoff_id`（内部自动建一张交接单）。

---

## 13. `release pin`

把某渠道钉回一个通过门禁的旧版本（回退）。

```text
qtcloud-product release pin <channel> <version> [--reason <text>]
```

`[人]` — 带执行守卫

**前置**：目标版本存在门禁通过的记录。

**输出**：`channel`、`from`、`to`、`reason`、`at`；写入审核记录。

---

## 附录：机器可读输出

所有 `--json` 输出共享外层结构：

```json
{ "ok": true, "command": "manifest check", "version": "v0.3.0",
  "data": { }, "errors": [], "exit_code": 0 }
```

`ok` 与退出码一致：`ok=false` 时 `exit_code` 非零。脚本判定只读 `ok` 与 `exit_code`，不解析文本。
