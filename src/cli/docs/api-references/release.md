# `qtcloud-product release` 命令行参考

产品云在这一段（GitHub Release 已存在 → 应用商店可下载）里的全部操作入口。形态与 Terraform 一致：**先计划、后执行**，审批的对象是那份计划文件，不是一条命令。

它只做产品层：认起点、备材料、交接、验收。打 tag、发制品、上传与晋升执行、CI 与门禁脚本在 `qtcloud-devops`。

```text
qtcloud-product release <subcommand> [args] [flags]
```

| 命令 | 一次意图 | 身份 |
|---|---|---|
| `validate` | 配置与材料合法吗（起点 / 策略 / 材料） | `[AI]` |
| `plan` | 这次要改什么（渠道从哪到哪、门禁结论、待人工项） | `[AI]` |
| `show` | 现在停在哪（渠道版本 / 待办 / 落后差） | `[AI]` |
| `apply` | 照计划执行 | `[人]` |

没有 `init`——策略就是仓里的 YAML；没有 `destroy`——发布过的东西不撤；**没有 `-auto-approve`**，也永远不会有。

## 全局约定

### 全局选项

| 选项 | 说明 |
|---|---|
| `-v, --version <V>` | 版本 `vX.Y.Z` 或 `latest`（缺省 `latest`） |
| `--json` | 机器可读；外层统一 `{ ok, command, version, data, errors, exit_code }` |
| `--repo <path>` | 应用仓；缺省当前目录所属仓 |
| `--app <name>` | 应用；缺省取 `plans/*.yaml` 里唯一的 `app` |

### 退出码

| 码 | 含义 |
|---|---|
| `0` | 成功，或全部检查通过 |
| `1` | 运行错误（认证失败、版本不存在、服务不可用） |
| `2` | 用法错误 |
| `3` | 校验未通过（`validate` 出现 `fail`；`show` 的 `downloadable=false`；计划已过期） |
| `4` | 守卫拒绝：`apply` 被非交互终端或自动化身份触发 |

### 守卫

`apply` 是唯一有副作用的命令。**守卫按身份判定，不按入口**：人可以在工作台上执行同样的动作，也可以在终端敲这条命令；被拒的是自动化身份——AI 或自动化令牌调用一律退出 `4`，零状态变更。AI 能做的是 `validate`、`plan`、`show`——**起草计划，不能执行计划**。

这不是可以通过参数绕过的约定：没有 `--force`、没有 `--yes`、没有 `-auto-approve`。

---

## 1. `validate`

配置与材料合法吗。只读，三态输出。

```text
qtcloud-product release validate [-v <version>]
        [--scope artifact,policy,materials]   # 缺省全跑
        [--strict] [--json]
```

| scope | 查什么 | 通过判据 |
|---|---|---|
| `artifact` | 起点 | 下载地址公开不带登录、校验和与制品一致、文件名符合历史模式 |
| `policy` | 策略文件 | 无 error，语法与字段合法 |
| `materials` | 商店呈现 | metainfo 五项齐全、reverse-DNS id 与上游一致、打包级别声明与实际一致、权限逐项有理由、四步自测结论与测试边界齐 |

`--strict` 把 warning 当 error（CI 用）。

**输出**：`checks[]`（`id` / `scope` / `state`（`pass` / `fail` / `skip`）/ `reason` / `hint`）。

**判据**：`skip` 必须带 `reason`，无理由的 `skip` 视为 `fail`。任一 `fail` 退出 `3`。

---

## 2. `plan`

这次要改什么。只读本地与远端回报，不改变任何状态。

```text
qtcloud-product release plan [-v <version>] [-out <file>] [--json]
```

**做什么**：算出这一版在各渠道的变更（`from` → `to`）、逐项门禁结论、以及需要人工点头的项；把制品的 `sha256` 写进计划，供执行时比对。

**选项**

| 选项 | 说明 |
|---|---|
| `-out <file>` | 把计划写成文件（JSON），交给人审阅或交给 `apply`；不写则只打印 |
| `--json` | 直接输出计划 JSON |

**输出字段**：`version`、`artifact`（`sha256` / `bytes` / `url`）、`channels[]`（`channel` / `from` / `to` / `action`（`handoff` / `promote` / `pin` / `no-op`））、`gates[]`、`manual[]`（要人点头的项）、`created_at`。

**判据**：`apply` 不接受「没有计划的变更」——凡要动渠道，必须先有一份计划。

---

## 3. `show`

现在停在哪。只读远端回报，一次三段。

```text
qtcloud-product release show [-v <version>] [--section channels,inbox,drift] [--json]
```

| 段 | 内容 |
|---|---|
| `channels` | 每渠道 `channel / revision / state / updated_at`；状态线 `intake → handed-off → uploading → in-store → downloadable` |
| `inbox` | 等人点头的项：`id / kind / channel / version / reason` |
| `drift` | 各渠道当前版本与计划目标的差：`channel / current / expected / gap / policy` |

**判据**：`in-store` 不等于发出去——商店里有这版与用户能下到它是两件事，只有 `downloadable` 算完成。`policy: report` 表示落后只报告、不自动补。

`show` 不给任意版本下结论：`downloadable` 是判据，脚本只读 `ok` 与 `exit_code`。

---

## 4. `apply`

照计划执行。`[人]`，带执行守卫。

```text
qtcloud-product release apply [<plan-file>] [-v <version>]
```

**两种用法**

| 用法 | 行为 |
|---|---|
| `apply <plan-file>` | 照文件执行，不再询问——文件本身就是审批对象 |
| `apply`（无文件） | 现算一份计划、打印出来、要求交互输入 `yes` 才执行 |

**执行前必查一项**：文件里的 `artifact.sha256` 必须等于当前制品的 `sha256`。不等说明制品被重发覆盖过，计划已过期——拒绝执行、退出 `3`，要求重新 `plan`。这是这条命令唯一的硬检查，也是「审的和跑的是同一份」的落地方式。

**做什么**：把计划里的 `handoff` / `promote` / `pin` 交给 `qtcloud-devops` 执行，返回交接单号与各渠道期望状态；写入签核记录（计划文件哈希、制品 digest、渠道变更、操作人、时间）。

**输出**：`handoff_id`、`channels[]`（`channel` / `from` / `to` / `expected_state`）、`planned_at`、`applied_at`。

**幂等**：同一计划文件重复执行返回原 `handoff_id`，不产生第二张单。

**守卫**：非交互终端或自动化身份退出 `4`。AI 可以生成计划文件，不能 apply 它。

---

## 附录 A：从旧命令迁移

| 旧 | 新 |
|---|---|
| `intake` / `plan lint` / `plan show` / `manifest check` | `validate --scope artifact` / `--scope policy` / `--scope materials` |
| `check`（五条版里的合并检查） | `validate` |
| `handoff` | `plan` + `apply <plan-file>` |
| `resync` / `pin` | 计划里 `action: pin` / 单渠道变更，由 `apply` 执行 |
| `status` / `inbox` / `drift` | `show --section channels` / `inbox` / `drift` |
| `verify` | `show` 的 `downloadable` 判据 + 退出码 |
| `confirm <item-id>` | 取消：审批对象是计划文件与 `apply` 本身 |

## 附录 B：机器可读输出

```json
{ "ok": true, "command": "plan", "version": "v0.3.0",
  "data": { }, "errors": [], "exit_code": 0 }
```

脚本只读 `ok` 与 `exit_code`，不解析文本。

## 附录 C：与 Terraform 的异同

借的：plan / apply 二分、计划文件即审批对象、执行前比对计划与现状、`--json` 输出与退出码分档。

不借的：本地 state 文件（状态由 `qtcloud-devops` 回报，双方各存一份只会漂移）、HCL 这类专用配置语言（策略就是 YAML）、provider 抽象（渠道只有两三条）、`-auto-approve`（审批必须是人）。

## 附录 D：不在这套命令里的东西

打 tag、发制品、构建——上游；snapcraft 上传、晋升执行、门禁脚本、CI——`qtcloud-devops`；需要向人解释信任的那类申请沟通——不做，也不自动化。
