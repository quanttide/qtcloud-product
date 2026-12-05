一、双通道分工（各管一段，不重叠）

FlatPark —— 诚实与沙盒裁判（里程碑级）

它不是“另一个商店”，而是一个跟你的生产方式天然兼容的裁判：从你自己的稳定公开 URL 拉官方 Linux 制品、校验和一致后放进 Flatpak 沙盒运行，不重新构建、不托管你的二进制 。它的原则是“harm and honesty, not taste”——不看你用什么工具写、不看用户量、不看项目年龄，只看包是否如实声明、是否能在沙盒里跑、是否恶意。AI 辅助产物不享受优待也不受歧视。

上架方式是开 issue 或 PR，PR 里必须写清：用了哪个下载地址、授予了哪些权限及理由、测了什么没测什么、截图来源 。每一次提交都有一个 reviewer 真的构建、安装、启动、跑主功能——这就是你要的“不可协商的外部约束”。

Snap Store —— 高频吞吐 + 灰度裁判（迭代级）

上传即走自动审核，无错误立刻可用；只有 classic confinement 需要预批准 。上传与发布到 channel 是两步独立动作，可以先把 revision 传上去，再按 edge → beta → candidate → stable 逐级晋升。

这条通道负责把 AI 的高频产出接住：每次迭代自动 snapcraft upload —release=edge，跑通自动检查就是一次有效发布，用户可以追 edge 通道。

两者关系，一句话：GitHub Releases 打底出制品 → Snap 承接高频发布并自动审核 → FlatPark 在里程碑节点做一次“真沙盒 + 真审核”的校准。Snap 快、FlatPark 慢，节奏本来就该错开，这是设计不是缺陷。

二、Studio 门禁引擎 v1（只服务这两条通道）

砍掉 Product Hunt 的 tagline 检查、itch.io 的 AI Disclosure、Flathub 的 manifest 人工规则，只保留双通道真正会挡你的项。

A 组 · 制品硬门槛（不过就挡发布）

1. GitHub Release 存在，稳定公开 URL 可下载（FlatPark 明确规定下载地址不能藏在登录后面 ）；

2. Checksum 可校验，FlatPark 安装时会比对校验和，不一致直接失败 ；

3. 文件命名规律稳定，每个版本遵循同一模式 ；

4. Snap 自动审核通过：snapcraft upload 后无 error 。

B 组 · 元数据与沙盒（影响能否合并/能否发布）

5. AppStream metainfo 五项齐全（id / name / summary / license / description），reverse-DNS id；

6. FlatPark 声明诚实：打包级别（Unmodified / Adapted / Modified / Reduced isolation）与实际一致，权限逐项 justified；

7. Snap confinement 选择：strict 优先；需要 classic 的要走预批准流程，别硬撞；

8. App ID 一致：如果上游已有 Flatpak 或 Tauri 的 app id，两边沿用同一个 。

C 组 · 功能可达（不挡但影响是否会被打回）

9. 四步自测可复现：构建 → 安装 → 启动 → 主功能跑通，PR 里诚实写测了什么、没测什么 ；

10. 重启后设置持久化，home 目录不出现意外新文件 ；

11. 升级链路顺畅：能从上一个版本平滑升级，不破坏用户数据。

每条对应一个可执行脚本或命令，AI 每轮迭代自动跑，输出 pass / fail / skip 三态报告。

三、AI 自动化边界（比上一版更松）

• ✅ 全自动：GitHub Releases 发布、snapcraft pack + upload —release=edge、门禁脚本本身、FlatPark PR 正文初稿和自测报告草稿、审核反馈回填门禁规则。

• ⚠️ AI 起草、人工按回车：FlatPark issue / PR 的正式提交（政策对 AI 产物不歧视，但 PR 里要如实声明测试边界 ）；Snap 从 beta 晋升 candidate / stable。

• ❌ 绝不自动化：classic confinement 的申请沟通。

对比上一版砍掉的红线：Flathub manifest 禁止 AI、elementary AppCenter 全禁 AI——这两条你本来就不做，红线自动消失。这是选双通道的隐性收益。

四、两层反馈闭环

内层（小时级）：门禁引擎本地跑，AI 自我修正。这是 AI 每天的方向来源。

外层（天/周级）：

• Snap 自动审核结果 + edge 通道安装量 → 高频信号，AI 直接消费；

• FlatPark reviewer 反馈 → 低频校准信号，凡是内层放行但 FlatPark 打回的问题，回填成门禁新规则。

闭环判据：连续 3 次 FlatPark 提交没有出现新的打回类型，说明内层门禁已经覆盖了 FlatPark 的 review runbook，飞轮成立。

五、30 天落地节奏

• Week 1｜Snap 通道先通：注册 snap 名、snapcraft.yaml 跑通、edge 通道能自动上传。门禁 A 组 1/3/4 + B 组 7 脚本化。

• Week 2｜FlatPark 首次提交：选一个最小应用，开 issue 走通“稳定 URL → 沙盒安装 → 主功能可跑”的最简路径。把 reviewer 反馈回填门禁，A 组 2 + B 组 5/6/8 补齐。

• Week 3｜Snap 灰度机制：edge → beta → candidate 晋升流程固化；C 组 9/10/11 自测脚本化，接到 CI。

• Week 4｜FlatPark 第二次提交 + 闭环校验：同一套门禁跑第二个应用，验证规则可复制；对照首次反馈看是否收敛。

六、主要风险与对冲

• FlatPark 规模小、反馈信号弱 → 用 Snap 的周活指标补信号，别指望单一渠道给全部答案。

• Snap classic confinement 卡审核 → 前期应用尽量设计成 strict 能跑，别把 classic 当默认选项。

• FlatPark reviewer 是人工、节奏不可控 → 只当里程碑裁判，高频迭代全压在 Snap edge 通道上，节奏不互相阻塞。

• 双通道元数据漂移 → AppStream metainfo 作为单一事实源，Snap 的 snapcraft.yaml 从它生成，避免两边描述不一致。




