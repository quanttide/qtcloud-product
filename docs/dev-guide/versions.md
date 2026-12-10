# 版本号怎么定

产品云对外只有一个版本号：主仓根目录的 `VERSION`。每个 scope 另有自己的版本（`src/site/package.json`、`src/lite/package.json`、`src/cli/Cargo.toml`、`src/studio/pubspec.yaml`、`src/provider/CHANGELOG.md`），那是对内的组件号。

## 判据：看文档与测试走到哪一步

不看代码行数，也不看功能列表。只看两件事：文档写到什么程度、测试盖到什么程度。

| 版本 | 文档 | 测试 | 能不能用 |
|---|---|---|---|
| `0.0.x` | 有设计稿，四分区不全 | 无 | 不能跑 |
| `0.1.0-alpha.x` | 主文档定稿，scope 文档齐 | 骨架级冒烟测试 | 有骨架，功能多未落地 |
| `0.1.0-beta.x` | 五面分工写定，各 scope 四分区齐全 | 每个已上线 scope 有行为测试，且 `test`/`lint`/`build` 全绿 | 部分面能看能用，闭环没打通 |
| `0.1.0` | 用户手册能让外人照着走完一次真实发布 | 端到端：`validate → plan → apply → show` 全链路有测试 | 一次真实发布能从头走到底 |
| `1.0.0` | 文档与实现一致，无「尚未实现」 | 上面那套连续跑过若干版 | 五个面全部上线且稳定 |

## 谁改这个号

人改，不由脚本推。脚本只读：`src/scripts/gen-versions.mjs` 把 `VERSION` 读进 site 与 studio 的数据里（lite 不再持数据）。

改的时候两处一起动：`VERSION` 与根 `CHANGELOG.md` 顶部条目。

## 现状（0.1.0-beta.7）

- 已经是 beta：五面分工写定，各 scope 四分区齐全，四个面上线（官网、工作台、服务端、餐厅端），前三者有行为测试
- 还不能到 0.1.0：命令行的 `release` 五命令调用即返回「尚未实现」，同一条发布从终端发不起来
