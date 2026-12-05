# `release` 命令参考

四条命令 `validate` / `plan` / `show` / `apply`，正本在仓根：

- 签名、参数、输出字段、退出码与迁移表：[docs/api-references/cli/release.md](../../../../docs/api-references/cli/release.md)
- 照着做：[docs/user-guide/release.md](../../../../docs/user-guide/release.md)
- 为什么这样设计：[docs/dev-guide/cli/release.md](../../../../docs/dev-guide/cli/release.md)

这里不复述，避免两份正本打架。本域在 `src/cli` 里目前只有命令骨架（`src/release/mod.rs` 只承载边界说明），实现随 0.2.0 落地。
