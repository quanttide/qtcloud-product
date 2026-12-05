# ROADMAP

## [0.2.0]

### 需求梳理

- [ ] `requirement` 支持用户任务管理：add / edit / remove 用户任务（活动 README 任务列表）
- [ ] `requirement` 支持用户活动管理：add 活动时自动创建目录与 README.md
- [ ] `requirement list` 支持 `--phase` / `--status` 过滤与 `--json` 输出

### 故事地图

- [ ] `story export` 支持 `--all`：为每个产品目录生成渲染数据
- [ ] `story map` 支持按 MVP 分界线可视化（mvp / future 分区展示）

### 发布（0.2.0：按新设计重做 release 域）

旧三命令 `status / audit / publish` 已删除，改五动词：`check / ship / status / confirm / verify`。

- [ ] `release check`：`--scope artifact|policy|materials`，三态 pass / fail / skip，`skip` 必须带理由
- [ ] `release ship`：幂等交接（同版本同渠道集合返回原 handoff_id）；`--pin --to-version` 回退，方向显式
- [ ] `release status`：三段输出（channels / inbox / drift），`--section` 取单段，`--watch` 跟变化
- [ ] `release confirm`：只由人执行，非交互或自动化身份退出 4；提交前比对制品 digest 与待办记录
- [ ] `release verify`：`downloadable` 布尔判据，只上传未验收按没发处理（退出码 3）
- [ ] 全局 `--json` 外层统一 `{ ok, command, version, data, errors, exit_code }`
- [ ] `qtcloud-devops` 侧状态回报接口（渠道 revision / state）

### 质量

- [ ] 覆盖率门禁：`cargo llvm-cov` 接入 CI
- [ ] `preflight.sh` 接入 CI 工作流（校验版本一致性 + CHANGELOG + 干净工作区）

## [0.3.0]

- [ ] 与 Studio 交互闭环：拖拽修改的故事地图可回写用户故事文档
- [ ] 领域仓库扫描：从 `docs/` 子模块（specification / handbook / tutorial）提取产品结构
- [ ] 产品组合视图数据：manifest 之外的跨产品统计输出

## 文档规范迁移（未排期）

新规范正本见 `docs/README.md`：四分区（intro / user-guide / api-references / dev-guide）、互不复述、成稿不夹提问。旧的单一指南形态停止扩写，按下面顺序逐步归位。

### 已完成

- [x] `intro/release.md`：发布要不要两级审、平台扮演什么角色、平台与产品云分工
- [x] `user-guide/release.md`：从 Release 已存在到商店可下载，前置 → 动作 → 验证
- [x] `api-references/cli/release.md`：五条命令的签名、输出字段、退出码与旧→新迁移表
- [x] `dev-guide/cli/release.md`：为什么五动词、为什么不做计划文件形态、守卫为何按身份判

### 待迁

- [ ] `dev-guide/positioning.md`：定位与核心设计——按新分区判断，产品意图进 `intro/`，实现层约束留 `dev-guide/`
- [ ] `dev-guide/ideas.md`：想法记录——逐条判定是意图（`intro/`）还是待评估方案（`dev-guide/`），只留当前有效的
- [ ] `dev-guide/architecture.md`：命名规范与数据流向——纯实现约束，留 `dev-guide/`，但需删掉与其他文档重复的部分
- [ ] `dev-guide/prd/`：PRD 与用户故事——需要动作的部分沉到 `user-guide/`，决策依据留 `dev-guide/`
- [ ] 全仓命令引用一致性检查：`qtcloud-product release` 五条命令在任何文档里不得出现旧名
