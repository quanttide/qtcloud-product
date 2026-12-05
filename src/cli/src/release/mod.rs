//! release 模块 — 发布管理：GitHub Release 已存在 → 应用商店可下载。
//!
//! 边界：只管产品层——认起点、定策略备材料、交接、卡点、验收。
//! 制品上传、晋升执行、CI 与门禁脚本属于 `qtcloud-devops`，不在本模块。
//!
//! 设计正本：
//! - 要不要这套            docs/intro/release.md
//! - 照着怎么做            docs/user-guide/release.md
//! - 命令签名与退出码      docs/api-references/cli/release.md
//! - 为什么这样设计        docs/dev-guide/cli/release.md
//!
//! 五条命令（一次意图一条）：check / ship / status / confirm / verify。
//! 按 status / audit / action 三分法归位：
//! - `status`、`verify` 只读并给判据 → status / audit
//! - `ship --pin`、`confirm` 有副作用且带人工守卫 → action
//!
//! 实现未落地：命令骨架在 `main.rs`，调用即返回「尚未实现」。
