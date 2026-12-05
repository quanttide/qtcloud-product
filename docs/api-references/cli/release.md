# `qtcloud-product release` 命令行参考

产品云在这一段（GitHub Release 已存在 → 应用商店可下载）里的全部操作入口。它管**产品层**：认起点、定策略备材料、交接、卡点、验收，外加随时看现状。
它**不负责**上传、晋升执行、CI 与门禁脚本实现——那些在 `qtcloud-devops`。

```text
qtcloud-product release <subcommand> [args] [flags]
```

五条命令，对应这条主线上的五个意图：

| 命令 | 一次意图 | 身份 |
|---|---|---|
| `check` | 发布前看差什么（起点 / 策略 / 材料） | `[AI]` |
| `ship` | 让某个渠道去某个版本（交接、补发、回退） | 前进 `[AI]`，回退 `[人]` |
| `status` | 现在卡在哪（渠道状态 / 人工待办 / 渠道落后） | `[AI]` 只读 |
| `confirm` | 替一件待办按回车 | `[人]` |
| `verify` | 用户能不能下到这一版 | `[AI]` |

## 全局约定

### 全局选项

| 选项 | 说明 |
|---|---|
| `--json` | 机器可读；外层统一 `{ ok, command, version, data, errors, exit_code }` |
| `--dry-run` | 只算不动：不建交接单、不落审核记录、不改状态 |
| `--repo <path>` | 指定应用仓；缺省用当前目录所属仓 |
| `--app <name>` | 指定应用；缺省取 `plans/*.yaml` 中唯一的 `app` |
| `--quiet` | 只输出结论行，供脚本判定 |

### 退出码

| 码 | 含义 |
|---|---|
| `0` | 成功，或全部检查通过 |
| `1` | 运行错误（认证失败、版本不存在、服务不可用） |
| `2` | 用法错误 |
| `3` | 校验未通过（`check` / `verify` 出现 `fail`，或 `downloadable=false`） |
| `4` | 守卫拒绝：应由人执行的动作被非交互或自动化身份触发 |

### 身份与守卫

`confirm` 永远是 `[人]`；`ship --pin`（回退）也是 `[人]`。二者在执行守卫下：非交互终端或自动化令牌调用一律退出 `4`，不产生任何状态变更。

**没有 `--force`、`--yes` 一类开关，也不会有。** 守卫按身份判定，不按参数判定——这是产品边界，不是可选项。

### 版本号

命令接受 `vX.Y.Z` 或 `latest`（该应用最近一个已发布 Release）。`ship --to-version` 除外，它必须是具体版本。

---

## 1. `check`

发布前把三件事一次看清：起点认不认、策略对不对、材料齐不齐。

```text
qtcloud-product release check <version>
        [--scope artifact,policy,materials]   # 缺省 all
        [--strict] [--json] [--quiet]
```

`[AI]`

| scope | 查什么 | 通过判据 |
|---|---|---|
| `artifact` | 起点三项 | 下载地址公开不带登录、校验和与制品一致、文件名符合历史模式 |
| `policy` | 策略文件与生效结果 | 无 error；同时回显 `defaults` 合并后的每个渠道配置 |
| `materials` | 商店呈现 | metainfo 五项齐全、reverse-DNS id 与上游一致、打包级别声明与实际一致、权限逐项有理由、四步自测结论与测试边界齐 |

`--strict` 把 warning 当 error（CI 用）。

**输出字段**：`scope`、`checks[]`（`id` / `scope` / `state`（`pass` / `fail` / `skip`）/ `reason` / `hint`）、`policy_effective`（`--scope policy` 时给合并结果）。

**退出码**：全部 `pass` 或带理由的 `skip` 为 `0`；任一 `fail` 为 `3`。`skip` 无 `reason` 视为 `fail`。

```bash
$ qtcloud-product release check v0.3.0 --scope artifact --quiet
pass
```

---

## 2. `ship`

让某个渠道去某个版本。三种用法共用一条命令：

- **交接（前进）**：`ship <version>` —— 按策略把这一版交给 DevOps 云，自此刻起制品进商店由它保证。
- **单渠道补发**：`ship <version> --channel snap` —— 只交一个渠道。
- **回退钉版**：`ship <channel> --to-version <v> --pin` —— 把渠道钉回一个门禁通过的旧版本，`[人]` 执行。

```text
qtcloud-product release ship <version> [--channel <name>] [--dry-run] [--json]
qtcloud-product release ship <channel> --to-version <version> --pin --reason <text>
```

**前置**：`check --scope all` 无 `fail`。任一不满足直接拒绝，并指出缺哪一步。

**选项**

| 选项 | 说明 |
|---|---|
| `--channel` | 只对某渠道生效；缺省按策略全量 |
| `--to-version` | 目标版本；仅 `--pin` 时使用 |
| `--pin` | 回退钉版，方向必须显式写——不按版本高低猜 |
| `--reason` | 回退与补发的理由，写入审核记录 |
| `--dry-run` | 只打印交接单，不创建 |

**输出字段**：`handoff_id`、`channels[]`（`channel` / `from` / `expected_state`）、`created_at`。

**幂等**：同一 version 且渠道集合相同的重复交接，返回原 `handoff_id`，不产生第二张单。渠道集合变化时新建一张，并在输出里标 `superseded`。

---

## 3. `status`

现在卡在哪。一次输出三段，默认全打。

```text
qtcloud-product release status [<version>] [--section channels,inbox,drift] [--watch] [--json]
```

`[AI]`（只读）

| 段 | 内容 |
|---|---|
| `channels` | 每渠道 `channel / revision / state / updated_at`；状态线 `intake → handed-off → uploading → in-store → downloadable` |
| `inbox` | 等人按回车的事：`id / kind / channel / version / reason / command` |
| `drift` | 各渠道当前版本与目标的差：`channel / current / expected / gap / policy` |

判据读两条：`in-store` 不等于发出去（商店里有这版，和用户能下到它不是一件事）；`policy: report` 表示落后只报告、不自动补。

`--watch` 持续输出变化行，直到全部 `downloadable` 或收到中断；`--json` 下每行一条 JSON。

**关键约束**：`inbox` 里的 `id` 是 `confirm` 的唯一入口——没有 id 就不能确认，这挡掉了「凭记忆 approve 一个版本」。

---

## 4. `confirm`

替一件待办按回车。`[人]`，带执行守卫。

```text
qtcloud-product release confirm <item-id> [--body-file <path>] [--note <text>]
```

待办的 `kind` 决定它做什么：

| kind | 动作 | 附件要求 |
|---|---|---|
| `approve` | 把候选版推成正式版 | `--note` 建议写明判断依据 |
| `submit` | 慢通道的正式提交（里程碑） | `--body-file` 必填，正文四项缺一不可 |

**慢通道正文四项**：下载地址公开可达、权限及理由逐项、测了什么与没测什么、每张截图能追到出处。缺任一项时命令报错并逐条指出，不落任何记录。

**输出**：`item_id`、`kind`、`channel`、`from`、`to`、`pr_url`（`submit` 时）、`at`；写入审核记录。

**守卫行为**：非交互终端或自动化身份调用退出 `4`，零状态变更。AI 可以起草正文（写进 `--body-file`），不能执行 `confirm`。

---

## 5. `verify`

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

**退出码**：全部 `downloadable` 为 `0`，否则 `3`。只上传未验收，按没发处理。

---

## 附录 A：从旧命令迁移

| 旧 | 新 |
|---|---|
| `intake` | `check --scope artifact` |
| `plan lint` / `plan show` | `check --scope policy`（生效策略在输出里回显） |
| `manifest check` | `check --scope materials` |
| `handoff` | `ship <version>` |
| `resync` | `ship <version> --channel <ch>` |
| `pin` | `ship <ch> --to-version <v> --pin` |
| `status` | `status --section channels` |
| `inbox` | `status --section inbox` |
| `drift` | `status --section drift` |
| `approve` | `confirm <item-id>`（`kind: approve`） |
| `submit` | `confirm <item-id> --body-file <path>`（`kind: submit`） |
| `verify` | 不变 |

## 附录 B：机器可读输出

```json
{ "ok": true, "command": "check", "version": "v0.3.0",
  "data": { }, "errors": [], "exit_code": 0 }
```

脚本只读 `ok` 与 `exit_code`，不解析文本。`status --json` 的每行是一条同构 JSON。

## 附录 C：不在这套命令里的东西

- 打 tag、发制品、构建——上游的事。
- `snapcraft` 上传、晋升执行、门禁脚本运行、CI 流水线——`qtcloud-devops` 的事。
- 需要向人解释信任的那类申请沟通——不做，也不自动化。
