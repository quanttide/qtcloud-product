# 发布命令行：设计取舍

这份文档记**为什么**这套命令长这样，给维护它的人看。签名、参数、输出与退出码在 [api-references/release.md](../api-references/release.md)；产品意图在 [intro/release.md](../../../../docs/intro/release.md)。分工是死的：那边答「怎么调用」，这里答「为什么不是别的形状」。

## 形态：抄 Terraform 的骨架

四条命令：`validate` / `plan` / `show` / `apply`。前三条只读，`apply` 是唯一的写，且只能人执行。

抄的是 plan / apply 二分——**审批的对象是一份计划文件，不是一条命令**。人审过 `plan.json`，`apply` 吃这个文件时不再询问；不带文件时现算一份、打印、要求打 `yes`。这样「谁批准了什么」有实物：文件里有制品 digest、每渠道 `from` / `to`、逐项门禁结论。

执行前必查一项：计划里的 `artifact.sha256` 必须等于当前制品的 digest。不等说明制品被重发覆盖过，计划已过期，拒绝执行并要求重新 `plan`。这一条就是 Terraform 那份「计划与现状不一致」的教训，落到我们场景里的样子。

没有 `init`（策略就是仓里的 YAML），没有 `destroy`（发布过的东西不撤），没有 `-auto-approve`。

## 为什么从「Release 已存在」开始

理由的正本在仓根 [docs/intro/release.md](../../../../docs/intro/release.md) 的「这条分界线为什么画在『Release 已经存在』」一节——那是跨 scope 的决策，属产品层。

对 CLI 的直接后果只有一条：**`release` 域里没有 `publish`，也不会有。** 早先的 `release publish`（预检 → 确认 → tag → push → GitHub Release）整段越界的实现已删除，见 [../api-references/release.md](../api-references/release.md) 的迁移表。

## 不抄什么

**本地 state 文件**：渠道停在哪一版由 `qtcloud-devops` 回报，双方各存一份只会漂移。我们没有「既执行又记账」的固有问题。

**专用配置语言**：HCL 那种语法不值得为两条渠道引入，YAML 够写。

**provider 抽象**：渠道只有两三条，抽出来比直接写难读。

## 守卫：按身份，不按参数

守卫判的是**身份，不是入口**。人可以从工作台点批准，也可以在终端敲 `apply`——两者是同一语义的两个入口，判据、鉴权、签核记录都在服务端统一。被拒的是自动化身份：AI 或令牌调用一律退 `4`，零状态变更。

全文没有 `--force`、`--yes`、`-auto-approve`。这条边界是立这套命令的理由：如果自动化也能执行那个回车，回车本身就是摆设。AI 能做的到 `plan -out` 为止——**起草计划，不能执行计划**。

## 三态与退出码

`pass` / `fail` / `skip`，`skip` 必须带理由，无理由视为 `fail`。退出码分档：`0` 通过、`1` 运行错误、`2` 用法错误、`3` 校验未通过（含计划过期、`downloadable=false`）、`4` 守卫拒绝。

`show` 的 `downloadable=false` 落 `3`——只上传未验收，在码上就和没发一样。

## 为什么是四条，不是两条也不是五条

- 两条（`plan` / `apply`）会把「配置合法性」和「变更对比」压在一起：材料缺失时你不想先算出一份计划再被拒。
- 五条及以上会把 `validate` 拆成起点/策略/材料三条、把 `show` 拆成状态/待办/落后三条，再把人按回车做成一条 `confirm` 命令——那是能力清单，不是意图清单。
- 四条正好对应四个独立意图：合法吗、要改什么、现在在哪、照计划执行。

## 停手的位置

再减一条就要把 `validate` 塞进 `plan` 的前置、或把 `show` 塞进 `plan` 的输入，那时排查「是配置错了还是状态没回来」就得靠读日志猜。留四条。

参数层还有空间：版本缺省 `latest`、`--scope` 缺省全跑。

## 设计变更记录

命令集被推翻过三次，记在这里，以后只读这一节判断当前设计：

| 轮次 | 形态 | 被什么推翻 |
|---|---|---|
| 一 | 十三条：`intake` / `plan lint` / `plan show` / `manifest check` / `handoff` / `resync` / `pin` / `status` / `inbox` / `drift` / `approve` / `submit` / `verify` | 一条内部 RPC 一条命令，用户得先背系统结构 |
| 二 | 五条：`check` / `ship` / `status` / `confirm` / `verify` | 合并线对了，但仍把「审批」做成一条命令 |
| 三 | 三条：`apply` / `status` / `confirm` | 形态错了：不是声明式骨架，`confirm` 仍是自造物 |
| 四（当前） | 四条：`validate` / `plan` / `show` / `apply` | — |

教训：命令集只在「形态」定下来之后才稳定。形态没定就精简，每轮都在重新推导；判断当前设计只认这张表的最后一行，不要读散落在别处的旧表述。

## 已认下的代价

- `plan` 会产文件，团队要约定它存在哪、什么时候作废。我们不追求彻底——过期的判据只有一条：digest 变了。
- `apply` 一条命令承担交接、晋升、回退三种变更——差别全在计划文件的 `action` 字段里，读日志要读计划而不是读命令。
- `show` 三段合一的输出在 `--json` 下是三个键（`channels` / `inbox` / `drift`），脚本取待办要读 `inbox`，不要解析文本。
