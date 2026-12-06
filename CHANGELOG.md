# Changelog

## [0.1.0-beta.7] - 2026-12-06

### 服务端上线，工作台真能批

服务端（`src/provider`）发布 `provider/v0.1.0` 并部署到阿里云函数计算，工作台从「只能看」变成「能签核」：

- 服务端新增 `GET /releases/current` 与 `GET`/`POST /releases/signoffs`：受理批准与打回，写成 `signoffs/<id>.json` 签核记录——哪一版、谁批的、什么时候、依据是什么；一版只留一条裁决，打回必须写依据
- 工作台先读服务端、不可达退回快照；批准与打回按钮接上，侧栏标明数据来源
- `gen-versions.mjs` 多出一份 `assets/data/release.json` 作为服务端数据源，随 CI 同步进桶
- 官网与小程序跟着把服务端记到第 4 阶段

### 删除描述已不存在代码的设计文档

工作台重写后，`docs/dev-guide/` 下的 `architecture.md`（UserActivity / UserTask / UserStory 与 ActivityLayerRow / TaskLayerRow / ReleaseRow 的类名映射）与 `design/`（StoryMapCanvas 组件设计）描述的是已删代码，还链向已删的 `requirement_screen.md`，一并删除并从 `dev-guide/README.md`、`docs/README.md`、`docs/myst.yml` 摘掉入口。工作台自身的界面与数据结构在 `src/studio/docs/`。

产品定位口径（`docs/index.md`、`dev-guide/positioning.md`）与需求归档（`dev-guide/prd/`）未动。

## [0.1.0-beta.6] - 2026-12-06

### 工作台走到上线

工作台从「展示产品需求」重写为「以发布为中心」——三屏答四问：发出去没有、发得怎么样、卡在谁那里、下一版该不该发——并首次上线 `studio.product.cloud.quanttide.com`。

按这个完成度重算五个面：

- 上线：官网、工作台、小程序——三个面有线上地址
- 验收：服务端——Go handler 与测试在，未部署
- 实现：命令行——`release` 四动词调用即返回「尚未实现」

动作口子仍空着：工作台的批准与打回按钮在位不可点，等服务端受理动作并写签核记录。产品档案（用户故事地图）从工作台资产目录归位到仓根 `assets/data/`，现由 provider 只读服务、暂无界面消费者。

## [0.1.0-beta.5] - 2026-12-05

### 产品级版本立起来

主仓 `VERSION` 是产品云对外唯一版本号，各 scope 各自报自己的号。此版按文档与测试完成度定：

- 文档：五个 scope 的四分区齐全，主文档五面分工写定
- 测试：官网 5 条、小程序 3 条、命令行 `cargo test`、服务端 `go test` 全绿
- 可用：官网 `product.cloud` 与小程序 `lite.product.cloud` 已上线；工作台、服务端有代码未部署；命令行 `release` 四动词仍是骨架

按这个完成度只够 0.1.0 的 beta：三个面能看，一个面能跑但不能真发，一个面还没部署。

## [0.0.1] - 2026-01-07

### 文档

IxD：增加用户故事地图组件设计。
ADD：增加用户故事地图领域模型设计。

### 代码

前端：实现用户故事地图 Canvas 组件。
