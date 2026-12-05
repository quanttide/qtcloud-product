# 服务端文档（provider）

分区纪律与仓根 `docs/README.md` 同一套：一份文档只服务一种读者、只回答一个问题。

| 分区 | 回答的问题 | 读者 |
|---|---|---|
| `intro/` | 服务端是什么、给谁用 | 判断这套要不要的人 |
| `user-guide/` | 怎么起、怎么部署、怎么排障 | 运维与开发者 |
| `api-references/` | 端点、错误码、数据契约 | 调它的人与客户端 |
| `dev-guide/` | 为什么这样实现、代码长什么样 | 维护代码的人 |

产品层的定位（三个面怎么分工、服务端存什么事实）在仓根 [docs/intro/index.md](../../../docs/intro/index.md)——那是跨 scope 的决策。这里只写服务端自己。

## 入口

- [服务端是什么](intro/index.md)
- [部署与运维](user-guide/index.md)
- [API 与数据契约](api-references/index.md)
- [实现与设计](dev-guide/index.md)
