# 发布编排操作指南（user-guide）

给人和 AI 共同照做的文档。每一步都写成「前置 → 动作 → 验证」，验证过不了就别往下走。

## 0. 这份文档的读法

- AI 可独立执行：标 `[AI]` 的步骤。
- 必须人等：标 `[人]` 的步骤——AI 只负责起草与检查，不替人按回车。
- 每步的验收命令给的是**期望输出**，不是「看起来对了」。

## 1. 落一份 plan `[AI]`

前置：应用仓已存在，且已能出制品。

动作：在仓内建 `plans/<app>.yaml`，最小可用内容：

```yaml
app: <应用名>
defaults:
  source: github-release
  gates: [checksum, naming, metainfo]
  on_gate_fail: block
  drift_policy: report
releases:
  - tag: "v*"
    channels:
      snap:
        upload: edge
        promote:
          stable: { by: manual }
```

验证：`qtcloud release plan show <app>` 能把这份 plan 完整回显，且 `qtcloud release plan lint <app>` 退出码 0。

## 2. 发一次版 `[AI]`

前置：plan 已 lint 通过；工作区干净。

动作：打 tag 并推送。

```bash
git tag v0.3.0 && git push origin v0.3.0
```

验证：`qtcloud release status v0.3.0` 输出的每个渠道都是 `pending` 或 `ready`，且 `source` 一行为 `github-release: published`。

判据：`source` 未 published 时，其余渠道一律不得推进——这是硬依赖，不是建议。

## 3. 跑门禁 `[AI]`

前置：制品已发布。

动作：`qtcloud release gates v0.3.0`

验证：逐条给出 `pass` / `fail` / `skip`；`fail` 时退出码非 0，且按 plan 的 `on_gate_fail: block` 阻断后续渠道。

判据：`skip` 必须带原因（例如「本渠道不适用」），不允许无理由跳过。

门禁条目按三组收敛，只留这两条通道真会挡你的项：

**A 组 · 制品硬门槛（不过就挡发布）**：GitHub Release 存在且下载地址不藏在登录后；校验和可校验，不一致直接失败；文件命名每个版本同一模式；`snapcraft upload` 后无 error。

**B 组 · 元数据与沙盒**：AppStream metainfo 五项齐全（id / name / summary / license / description）且用 reverse-DNS id；声明诚实——打包级别（Unmodified / Adapted / Modified / Reduced isolation）与实际一致、权限逐项有理由；confinement 先 strict，需要 classic 要走预批准；上游已有 app id 的（Flatpak、Tauri）沿用同一个。

**C 组 · 功能可达（不挡发布，但会被打回）**：四步自测可复现（构建 → 安装 → 启动 → 主功能跑通）；重启后设置持久化、home 下无意外新文件；能从上一版平滑升级、不破坏数据。

别人的红线不抄：Flathub 禁 AI、itch.io 要 AI 披露、Product Hunt 看口号，这三条与本方案无关。

## 4. 快通道上传与晋升

- 上传 edge `[AI]`：`qtcloud release push v0.3.0 --channel snap:edge`；验证 `qtcloud release status` 里 `snap:edge = v0.3.0`。
- 晋升 beta `[AI]`：满足 plan 的 `when` 条件时执行 `qtcloud release promote v0.3.0 --channel snap:beta`；条件不满足时命令应拒绝执行并回显未满足项。
- 晋升 formal `[人]`：AI 起草晋升说明并跑完全部门禁，由人执行 `qtcloud release approve v0.3.0 --channel snap:stable`。

判据：AI 在任何情况下不得执行 `approve`。

## 5. 里程碑走慢通道 `[人]`

前置：本次发布被标记为 milestone（plan 里 `milestone: true` 的那条）。

动作：AI 起草提交正文，必须包含四项——下载地址、申请的权限及理由、测了什么与没测什么、截图来源；人审核后提交。

验证：提交后 `qtcloud release status v0.3.0` 的 `flatpark` 行为 `submitted` 并带 PR 链接。

判据：正文缺任一必填项时，`qtcloud release submit --dry-run` 应报错而不是生成草稿。

## 6. 等人工卡点

动作：`qtcloud release inbox` 列出所有等人动作；每条含渠道、目标版本、卡住原因、可执行命令。

判据：卡点未处理时该渠道状态为 `blocked-on-human`，且不得被其他渠道的推进掩盖。

## 7. 落后与回退

- 查看落后：`qtcloud release drift` —— 列出各渠道当前版本与 plan 期望版本的差。
- 补发 `[人]`：`drift_policy: report` 下平台只报告不自动补；人要补时执行 `qtcloud release resync <channel>`。
- 门禁失败后的回退 `[人]`：把目标渠道钉回上一个通过门禁的版本，命令 `qtcloud release pin <channel> <version>`；验证 `drift` 显示该渠道与目标一致、且回退动作进审计日志。

## 8. AI 操作边界（一表定死）

| 动作 | AI |
|---|---|
| 写/改 plan、lint | 可执行 |
| 打 tag、发制品、跑门禁、上传 edge、按条件晋升 beta/candidate | 可执行 |
| 晋升 formal（stable）、慢通道正式提交、resync、pin | 只起草，人等 |
| 需要向人解释信任的申请沟通 | 不参与 |

## 9. 两层反馈闭环

内层是小时级：门禁在本地跑，AI 自己修正，这是它每天的方向来源。

外层是低频：Snap 的自动审核结果与 edge 安装量直接消费；FlatPark 的 reviewer 反馈是校准信号——凡内层放行却被它打回的，回填成门禁的一条新规则。

闭环成立的判据只有一个：连续三次 FlatPark 提交都没有出现新的打回类型。在那之前，这条环还没闭上。

## 10. 上线节奏（第一个月）

- **第 1 周**：Snap 通道先通——注册 snap 名、`snapcraft.yaml` 跑通、edge 能自动上传；脚本化 A 组 1/3/4 与 B 组 7。
- **第 2 周**：FlatPark 首次提交——选最小应用走通「稳定 URL → 沙盒安装 → 主功能可跑」；把 reviewer 反馈回填门禁，补 A 组 2 与 B 组 5/6/8。
- **第 3 周**：灰度固化——edge → beta → candidate 的晋升流程定死；C 组 9/10/11 自测脚本挂进 CI。
- **第 4 周**：第二次 FlatPark 提交 + 闭环校验——同一套门禁跑第二个应用，验规则可复制、看打回是否收敛。

## 11. 两条最常见的故障

- **把 classic 当默认**：审核会卡住，发布被前置阻塞。前期应用尽量设计成 strict 就能跑。
- **两边元数据漂移**：把 AppStream metainfo 当唯一事实源，`snapcraft.yaml` 从它生成，永远不手写第二份。
