# CONTRIBUTING

## 开发环境

- Rust 工具链（`rustup` + `cargo`）
- git（发布与集成测试需要）

## 常用命令

```bash
cargo build                 # 构建
cargo test                  # 单元测试 + CLI 集成测试
cargo run -- requirement list
cargo clippy -- -D warnings # 静态检查
```

## 代码约定

- 模块按命令组织：`src/<command>/mod.rs` + 子模块（status / audit / action 三分法）
- 用户故事文档解析在 `requirement` 模块内完成，其他模块不直接解析文档
- 网络 git 操作使用系统 `git` 命令（见 AGENTS.md 设计决策）
- 中文注释与中文输出
- 每个公开函数附文档注释；测试覆盖解析、校验与门禁逻辑

## 文档

文档规范的正本在 `docs/README.md`，这里只列动手时的四条：

- **先定分区再动笔**：`intro/`（要不要用）、`user-guide/`（照着做）、`api-references/`（怎么调用）、`dev-guide/`（为什么）。判断依据是先想清读者，再看内容回答哪个问题。
- **参考与取舍分家**：签名、选项、输出字段、退出码进 `api-references/`；为什么这么设计进 `dev-guide/`。参考里解释原因、或 guide 里重复签名，都算写错。
- **命令变动同批改三处**：`user-guide` 的引用、`api-references` 的定义、参考附录里的「旧 → 新」迁移表。少改一处，下一个人就会照着旧名敲。
- **导航同批登记**：`docs/myst.yml` 的 `toc` 与 `dev-guide/README.md` 的入口列表一起更新，否则新文档线上点不到。

改写或拆分既有文档时，先按 `docs/README.md` 的「覆盖前先认领原稿要点」做一遍，别直接覆盖。

## 提交规范

- feat / fix / docs / refactor / chore 前缀，描述用中文
- 变更同时更新 `CHANGELOG.md`
- 涉及用户故事文档格式的变更必须同步 `docs/api-references/requirement.md`、`docs/dev-guide/architecture.md` 与 `ROADMAP.md`

## 发布流程

```bash
# 1. 更新 CHANGELOG.md（新增版本节）与 Cargo.toml 版本
# 2. 预检
cargo test
cargo clippy -- -D warnings
# 3. 发布：打 tag 与出制品由上游发布流程负责（或 qtcloud-devops），
#    本 CLI 的 release 域从「Release 已存在」开始，负责交接与验收
qtcloud-product release validate -v vX.Y.Z
qtcloud-product release plan -v vX.Y.Z -out plan.json
qtcloud-product release apply plan.json   # 由人执行
```

## 测试组织

- `src/**` 内联单元测试：解析、校验、门禁逻辑
- `tests/cli.rs` 集成测试：以 `CARGO_BIN_EXE_qtcloud-product` 运行二进制
- 测试中 git 仓库操作使用 `tempfile::tempdir` 隔离，不触碰真实仓库
