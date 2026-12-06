# 架构：以用户故事为中心的需求梳理

## 领域模型

qtcloud-product 的领域核心是**用户故事**（对应 Studio 的三层故事地图模型）：

```
用户活动（UserActivity）— 地图的脊柱，如「管理用户故事」
└── 用户任务（UserTask）— 行走的骨骼，如「细化用户故事」
    └── 用户故事（UserStory）— 最小需求单元，如「编辑用户故事」
```

CLI 以用户故事文档为事实源（`docs/dev-guide/prd/stories/stories/<activity>/*.md`），
其余能力（故事地图、版本计划、渲染数据、发布）都是用户故事的视图或加工。

## 模块划分

| 模块 | 职责 | 输入 | 输出 | 文档 |
|------|------|------|------|------|
| `requirement` | 用户故事文档管理（解析/增删改查/状态） | 故事文档 | 结构化用户故事 | [requirement](../api-references/requirement.md) |
| `story` | 故事地图视图与渲染数据加工 | 用户故事 | 地图视图 / `assets/data/` JSON | [story](../api-references/story.md) |
| `roadmap` | 版本计划（MVP / 未来迭代） | 用户故事 | 计划文档 | [roadmap](../api-references/roadmap.md) |
| `release` | 发布管理（validate / plan / show / apply） | 策略文件 + GitHub Release + DevOps 云回报 | 交接单 / 签核记录 | [release](../api-references/release.md) |
| `doctor` | 环境诊断 | 工具链 | 诊断报告 | [doctor](../api-references/doctor.md) |
| `source` | git 命令封装 | — | — | — |

## 命令组织：动词工作流 + 名词原子操作

双轨制：**动词层**（阶段工作流，围绕工作流程深度组织）+ **名词层**（原子对象操作，保留现状）。

### 名词层（现状，兼容）

```
requirement list / show / add / edit / remove / status
story status / map / export
roadmap status / plan
release validate / plan / show / apply             # 起点：GitHub Release 已存在
doctor status
```

### 动词层（阶段工作流，演进方向）

```
clarify                          # 需求阶段：捕捉 → 划分 → 调整 → 评审 → 定稿
design                           # 规格阶段：事件风暴 → 规格文档
plan                             # 迭代阶段：版本计划 → MVP 发布线
accept                           # 验收阶段：用例 → 敏捷验收
operate                          # 运营阶段：观测 → 找结构
```

原则：

- 动词子命令 = 阶段的流程步骤，按执行顺序排列——内部结构即阶段方法论
- 动词 = 工作台：不带参数运行显示该阶段当前状态 + 下一步建议（聚合各名词 status）
- **动词编排，名词执行**：动词内部委托名词实现（`clarify review` 聚合 `requirement status` + `story map` + 需求 audit），不复制名词逻辑
- 动词是流程门禁：`clarify finalize` 前置检查不通过即拒绝进入下一阶段（规格 R3/R8 在流程层强制）
- 跨阶段聚合动作（status / audit / help）与 release 保持名词/动词顶层不变

对应关系：动词顶层 = 产品阶段镜像（clarify=策划、design=架构师、plan=项目经理、accept=QA、operate=运营），与档案 stage 组织一致。

## status / audit / action 三分法

所有命令按输入来源和副作用分为三类：

| 类别 | 读 source | 读契约/门禁 | 写（副作用） |
|------|-----------|-------------|-------------|
| **status** | ✅ 当前状态 | ❌ | ❌ |
| **audit** | ✅ 源码/系统 | ✅ 标准/门禁 | ❌ |
| **action** | ✅ | ✅ | ✅ 执行 |

### status — 事实

只读 source（文件系统、git），不做判定。

```
requirement status  用户故事数量/阶段/状态分布
story status        活动/任务/故事三层统计
roadmap status      版本计划目录与故事分布
release show        渠道版本/待办/落后差
doctor status       工具链安装状态
```

输出：数据。无 ❌ 图标，无门禁判定。

### audit — 标准

读 source + 对照标准判定 pass/fail。

```
release validate --scope artifact,policy,materials  起点三项 / 策略 / 商店材料，三态 pass·fail·skip
release show --section channels                    商店可下载判据（downloadable）
audit                                             聚合：渲染数据校验
```

输出：✅/❌。门禁不达标退出码 1。

### action — 执行

读 source + 读门禁 + 写。

```
requirement add/edit/remove   写故事文档
story export                  加工 assets/data/ 渲染数据 + 同步 manifest
roadmap plan                  写版本计划文档
release plan                  变更计划（渠道 from → to、门禁、待人工项），`-out` 存文件
release apply                 照计划执行（人工守卫，非交互退出 4）
```

## 数据流：用户故事 → 产品档案

```
docs/dev-guide/prd/stories/         （事实源：用户故事文档）
        │  requirement 模块解析
        ▼
用户故事结构化数据（id/title/activity/task/phase/status）
        │  story export 生成
        ▼
assets/data/products/qtcloud-product.json   （产品档案）
assets/data/manifest.json                   （产品清单，同步更新）
        │  provider 只读服务（GET /manifest、GET /products/{name}）
        ▼
产品文档 JSON

当前这份产品档案没有界面消费者：工作台已改为发布视图（站与组件阶段），不再渲染产品档案。
```

`story export` 只重建故事地图结构，人工维护的 `title` / `tagline` /
`designIdea` / `mvpLinePosition` 在未显式覆盖时从现有文件保留。

## 发布流程

`release` 域只管「GitHub Release 已存在 → 应用商店可下载」这一段：认起点、定策略备材料、
交接、人工卡点、验收可下载。打 tag、发制品、上传与晋升执行、CI 与门禁脚本不在这里——
起点之前归上游，执行侧归 `qtcloud-devops`。

版本号格式 `vX.Y.Z` 或 `latest`。四动词的设计取舍见 [release.md](release.md)，操作见
[user-guide/release.md](../user-guide/release.md)，签名与退出码见
[api-references/release.md](../api-references/release.md)；跨 scope 的边界（产品云与 DevOps 云各管哪段）
在仓根 `docs/intro/release.md`。

## 设计决策

- 用户故事文档用 Markdown + YAML frontmatter（简化键值解析，不引入 serde_yaml）
- 网络 git 操作（push / ls-remote）一律走系统 `git` 命令，不用 git2
  （credential helper 兼容性，见 AGENTS.md）
- 发布 tag 前缀约定与 qtcloud-devops 一致（`cli/vX.Y.Z`）

## 相关文档

- [规格对比：事件风暴规格 vs 当前 CLI](specification-gap.md) — 规格与实现的差距及演进方向
