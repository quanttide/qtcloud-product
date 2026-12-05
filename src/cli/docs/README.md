# CLI 文档

`src/cli` 的文档。分区与仓根 `docs/README.md` 同一套规范：**一份文档只服务一种读者、只回答一个问题**。

| 分区 | 回答的问题 | 读者 | 不写什么 |
|---|---|---|---|
| `intro/` | 这个 CLI 是什么、要不要用 | 第一次接触的人 | 参数、字段、实现约束 |
| `user-guide/` | 照着做什么 | 要用它的人与 AI | 为什么这么设计 |
| `api-references/` | 怎么调用 | 查签名的人与脚本 | 背景与取舍 |
| `dev-guide/` | 为什么这样实现 | 维护代码的人 | 操作步骤 |

三条纪律与仓根一致：互不复述（同一件事只有一个正本，其余换成链接）；成稿不夹提问；覆盖旧文前先认领原稿要点。

`release` 域的完整文档就在这里（user-guide / api-references / dev-guide 各一份）；仓根 `docs/intro/release.md` 只讲产品层边界——产品云与 DevOps 云各保证哪一段，那一条跨 scope。

## 入口

- [这个 CLI 是什么](intro/index.md)
- [上手与操作](user-guide/index.md)
- [命令签名与退出码](api-references/global.md)
- [实现与设计](dev-guide/README.md)
