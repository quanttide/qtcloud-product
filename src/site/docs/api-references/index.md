# 入口与地址

官网不分发数据，只分发人和入口。这里登记每个入口指向哪里。

| 入口 | 给谁 | 地址 |
|---|---|---|
| Lite | 手机上只看的人 | `lite.product.cloud.quanttide.com` |
| 工作台 | 要审要批要发的人 | `studio.product.cloud.quanttide.com` |
| 命令行 | 让 AI 或脚本跑发布的人 | 安装指引 + [`src/cli/docs`](../../../cli/docs/README.md) |
| 服务端 API | 要把数据接进自己系统的人 | 网关 `api.quanttide.com/qtcloud-product`（预留） |

## 数据约定

官网**不调用服务端读接口**，页面内容全部静态。它唯一的动态成分是这些入口地址——地址变更时改这里与页面，两处同批改。

判据：如果某个入口地址还没开通，官网上不放死链，要么标「即将开放」，要么先不列。
