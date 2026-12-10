# Changelog

## [0.1.0-beta.8] - 2026-12-10

### 产品档案归位：lite 的五段事实搬进工作台

- 侧栏新增「产品」屏：产品清单带发布结论，点一行进详情，一页读完结构、需求、原型、计划、发布情况
- 结构按组件逐行给版本、四点阵阶段与阶段词；需求给画像 + 活动/任务/故事三层；原型给页清单并可打开原型页；计划带 P0/P1 与待外部依赖项；发布轨道按站给状态、日期或地址
- 数据是真实业务数据，从 lite 迁到 `assets/data/product/`（六份 JSON）；原型页随之进 `assets/prototype/`，随 Web 版发布
- `gen-versions.mjs` 的发布轨道输入改为 `assets/data/product/release.json`，组件版本写 site 与 studio 两处；deploy-studio 构建前补跑生成器
- 依赖新增 `url_launcher`（打开原型页）

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0-beta.7] - 2026-12-06

### 修：deploy-studio 的重复 env 块

上一版给流水线注入 `PROVIDER_BASE_URL` 时插了第二个 `env:` 键，YAML 重复键让 workflow 直接失效、`studio/*` tag 部署全部 0 秒失败。合并成一个 `env` 块，构建参数照常注入。

## [0.1.0-beta.6] - 2026-12-06

### Added

- 工作台接服务端：先请求 `GET /releases/current`，不可达退回打包快照；侧栏标明当前来源是「服务端」还是「只读快照」
- 批准与打回真能提交：`POST /releases/signoffs` 写签核记录，整屏变成「这一版已批准 / 已打回」并带署名、时间、依据；已裁决后按钮变灰（一版只留一条记录）
- 服务端地址由构建参数 `--dart-define=PROVIDER_BASE_URL=...` 给出；没给时按钮灰着，结论行写「未接服务端 · 只能看不能批」

### 依赖

- 新增 `http`

## [0.1.0-beta.5] - 2026-12-06

### 阶段数据刷新

工作台已上线（`studio.product.cloud.quanttide.com`），产品版本跟到 `0.1.0-beta.6`：第二屏不再把自己列进「未上线的组件」。

## [0.1.0-beta.4] - 2026-12-06

### Changed

- **重写为以发布为中心的工作台。** 三屏回答四问：发布（发出去没有、发得怎么样）、未到位（卡在谁那里）、下一步（下一版该不该发）。数据换成发布事实：站取自 `src/lite/src/data/release.json`，组件版本与阶段取自各 scope 版本文件，由 `src/scripts/gen-versions.mjs` 合成 `assets/data/release.json`。
- 动作先占位：批准与打回按钮 `onPressed: null`，旁边写清服务端未受理前不算数。

### Removed

- 旧六页（产品云外壳、需求、规格、开发、验收、运营）与它们独占的模型、画布、夹具一并下线；产品空间的多产品切换器随之下线——除产品云自己外没有第二个产品的发布事实。
- 产品档案（`manifest.json` + `products/*.json`）从 Studio 资产目录迁回仓根 `assets/data/`：它们本来就不是工作台的数据，CLI 写、provider 读、CI 同步都按仓根 `assets/data/` 走。

## [0.1.0-beta.3] - 2026-08-21

### Changed

- 故事卡精简：卡片信息为标题 + 状态色点（待办灰 / 进行中蓝 / 评审中紫 / 已完成绿）与 hover 交互暗示，移除描述摘要（模型保留 description 字段，仅卡片不展示）。

## [0.1.0-beta.2] - 2026-08-21

### Changed

- 需求页重构为**泳道式用户故事地图**：横向三层泳道（活动橙卡跨列合并 / 任务紫卡 / 故事白卡），任务与故事泳道每列画列边界竖线，纵向贯通对齐——同一列的活动归属、任务与卡片一目了然（泳道式划线，修复"只有看、不能用的示意图"层级绑定问题）。
- 活动、任务与故事统一为卡片形态（层次配色区分：橙 / 紫 / 白）。

### Added

- 故事卡片信息：状态色点（待办灰 / 进行中蓝 / 评审中紫 / 已完成绿）+ 描述摘要 + hover 高亮与展开图标（修复"卡片只有标题、无法区分与操作"问题）。

## [0.1.0-beta.1] - 2026-08-18

### Added

- 开发看板：以开发任务（DevTask，由用户故事经再分析拆解）为卡片，四列流转（未开始/进行中/评审中/已完成），拖拽移动状态；卡片标注来源用户故事（可追溯）。
- 验收模块：交付门禁，验收项按用户故事分组（需求验收 + 异常场景验收，后者从事件风暴异常事件派生，实现规格→验收可追溯）；顶部通过率与状态统计、筛选（全部/未验收/通过/失败），失败记录原因（打回开发）。
- 运营模块：维护者反思 + 用户反馈双 Tab；反馈按类型（建议/问题/表扬）与处理状态（未处理/已采纳/已转需求）管理，点击流转；采纳的反馈回流到需求。
- 运营种子数据：6 个产品各注入维护者反思与用户反馈（反馈与验收失败项呼应，形成"打回开发 → 用户反馈 → 已转需求"闭环）。

### Changed

- 需求页故事状态扩展评审中（review），与开发看板评审列统一。
- 默认页面改为量潮产品云（qtcloud-product）。

## [0.1.0-alpha.8] - 2026-08-17

### Added

- 规格页事件风暴 MVP：数据驱动的事件流时间线（领域事件按时间顺序展开，点击查看命令/参与者/聚合/策略/查询模型详情）。
- 事件风暴种子数据：6 个产品各注入事件流场景（含异常分支事件，红色警示并标注分岔来源）。
- 部署缓存策略：main.dart.js 与种子数据 JSON 改为 no-cache 上传，发布后浏览器普通刷新即可见新数据；Service Worker 卸载补丁自动清理旧缓存。

### Changed

- 时间线双轨结构：异常事件从源事件分岔（不占主线位置），详情展示"分岔自"关系。

## [0.1.0-alpha.7] - 2026-08-17

### Fixed

- 部署时禁用 Service Worker，修复发布后浏览器缓存旧种子数据的问题（硬刷新无效，需清缓存才可见新数据）。

## [0.1.0-alpha.6] - 2026-08-17

### Fixed

- 修正 phase 枚举值：将 next 和 research 改为 future。
- 修正 CHANGELOG 格式（Keep a Changelog 标准）。

### Changed

- 严格遵循 requirement.md 更新 qtcloud-product 需求故事地图：添加梳理产品需求和评审产品需求任务及故事点。
- 更新 qtcloud-product 需求故事地图：添加 AI 生成、反馈、颗粒度检查和编辑故事点。

## [0.1.0-alpha.5] - 2026-08-17

### Added

- 为 qtcloud、qtcloud-secret、qthealth 新增种子数据。
- 新增产品数据只读 Provider 及其部署流水线。
- 新增产品数据桶与函数计算容器应用的基础设施配置。

### Changed

- 重构 qtcloud-product 用户故事地图，更新产品定位与设计思想。
- 种子数据迁移至 `src/studio/assets/data` 真实目录（替换符号链接）。
- 组件测试改用内置夹具，与种子数据解耦。

### Removed

- 移除遗留的旧 assets 数据目录。

## [0.1.0-alpha.4] - 2026-08-16

### Fixed

- 滚动条拇指改为布局阶段计算（原 build 阶段早于布局导致拇指永不显示）；滚动条加宽加深。

## [0.1.0-alpha.3] - 2026-08-16

### Fixed

- 滚动条修复：矩阵看板双层滚动条改为视口叠加式（垂直在右、水平在底，常显可拖动），不再藏于内容底部。

## [0.1.0-alpha.2] - 2026-08-16

### Added

- 需求看板（二维矩阵）双层滚动条常显（垂直浏览 Release 行、水平浏览任务列），不再隐藏滚动指示。
- 种子数据更新为 stage/lifecycle 形态（qtcloud-devops：生命周期八阶段 + 平台治理），新增故事文档 `docs/stories/`；新增 `src/cli/`（qtcloud-product-cli，Rust）。

## [0.1.0-alpha.1] - 2026-08-16

### Added

- 重构为产品云形态（参考项目管理软件）：顶部产品切换器（每个产品 = 一个项目空间，展示标题如「量潮DevOps云」，唯一命名 qtcloud-devops 用于识别）。
- 需求模块：用户故事地图看板升级为「二维矩阵 + 跨列合并」（活动层橙 → 任务层紫 → Release 行，可折叠）。
- 规格模块：事件风暴占位页。
- 页面分解至 `lib/screens/`（ProductCloudScreen / RequirementScreen / SpecificationScreen）。
- 故事卡片精简为仅展示标题（描述/阶段/状态保留在数据模型中）。
- 种子数据提取至仓库根 `assets/data/`（manifest + 每产品一个 JSON），Studio 仅加载渲染；约定 CLI 负责加工种子数据。
- 新增 `src/cli/`（qtcloud-product-cli，Rust）：契约、需求、规格、种子数据加工等模块。
- 部署：新增 deploy-studio CI（`studio/*` tag → OSS + CDN）与 manifests/terraform IaC，上线 https://product.cloud.quanttide.com。

## [0.0.1] - 2026-01-07

### Added

- IxD：增加用户故事地图组件设计。
- ADD：增加用户故事地图领域模型设计。
- 前端：实现用户故事地图 Canvas 组件。
