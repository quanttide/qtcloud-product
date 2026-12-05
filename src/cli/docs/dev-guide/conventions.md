# 代码约定

## 模块组织

- 模块按命令组织：`src/<command>/mod.rs` + 子模块
- 用户故事文档的解析与写入只在 `requirement` 模块内完成，其他模块不直接解析文档
- 外部工具链调用集中在 `doctor`；网络 git 操作见下

## 三分法

所有命令按输入来源与副作用分三类：`status`（只读事实）、`audit`（只读 + 门禁判据）、`action`（有副作用）。命令名本身声明类别，详见 [架构](architecture.md)。

## 网络 git 操作

任何需要网络的 git 操作（push / fetch / pull / ls-remote）用 `std::process::Command::new("git")`，不用 git2——git2 缺 credential callback，连 HTTPS 会报 authentication required；系统 git 会用用户已配置的 credential helper。git2 只用于纯本地操作。

## 提交与变更

- 提交前缀 `feat / fix / docs / refactor / chore`，描述用中文
- 变更同时更新 `CHANGELOG.md`
- **命令改名或增删时同批改三处**：`src/cli/docs/api-references/` 的签名、`user-guide/` 的引用、README 的命令总表；旧命令在迁移表里留一条
- 当前设计只认 `docs/dev-guide/cli/release.md` 的「设计变更记录」最后一行，不读散落各处的旧表述

## 测试

- `src/**` 内联单元测试：解析、校验、门禁逻辑
- `tests/cli.rs` 集成测试：用 `CARGO_BIN_EXE_qtcloud-product` 跑二进制
- 涉及 git 的测试用 `tempfile::tempdir` 隔离，不碰真实仓库
