# 实现与设计

## 代码结构

```
src/studio/
├── lib/
│   ├── main.dart                       # 入口：加载发布现状后渲染
│   ├── data/release_loader.dart        # 数据入口（本地资产 → 服务端的替换点）
│   ├── models/release_models.dart      # Station / Component / ReleaseOverview
│   ├── screens/workbench_screen.dart   # 外壳：顶部产品级版本 + 三屏导航
│   ├── screens/release_screen.dart     # 屏 1 发布
│   ├── screens/gaps_screen.dart        # 屏 2 未到位
│   ├── screens/plan_screen.dart        # 屏 3 下一步
│   └── widgets/conclusion_bar.dart     # 结论行与分区标题
├── assets/data/release.json            # 离线快照（生成器加工，勿手改）
└── test/workbench_test.dart            # 组件测试（内置夹具）
```

## 三屏与两问

| 屏 | 文件 | 读什么 | 回答 |
|---|---|---|---|
| 发布 | `screens/release_screen.dart` | `stations` | 发出去没有、发得怎么样 |
| 未到位 | `screens/gaps_screen.dart` | `stations` + `components` | 卡在谁那里 |
| 下一步 | `screens/plan_screen.dart` | 无（判据与指路） | 下一版该不该发 |

## 为什么这样实现

**结论先行。** 每屏顶部一条 `ConclusionBar`：一句结论 + 一句依据。依据必须能让人反推出算的是哪两个数（几站已发 / 几个组件未上线）。

**派生判据放模型。** `pendingStations`、`offlineComponents` 写在 `ReleaseOverview` 里，三屏共用一份算法；页面只渲染。

**动作先占位、不假装能点。** 服务端没受理动作之前，批准与打回的按钮 `onPressed: null`，并在旁边写清「只落在界面上的批准不算数」。宁可空着，也不给一个点了没后果的按钮。

**不自造态。** 仓内事实只有「已发 / 未发」，页面就只渲染两档；服务端的五态线（intake → handed-off → uploading → in-store → downloadable）接通后再加，不加中间态占位。

## 数据从哪来

`assets/data/release.json` 由 `src/scripts/gen-versions.mjs` 生成，别手改——改了下次构建就被覆盖。要改站的状态，改 `assets/data/product/release.json`；要改组件阶段，改生成器的 `STAGE_NOTE` 与各 scope 的版本文件。

**数据不是只从这份快照来。** 工作台先请求服务端 `GET /releases/current`（地址由构建参数 `--dart-define=PROVIDER_BASE_URL=...` 给出），服务端不可达才退回这份快照；侧栏会标明当前是「服务端」还是「只读快照」。

**批准与打回只有服务端能受理。** 提交到 `POST /releases/signoffs`，服务端写一条签核记录（哪一版、谁批的、什么时候、依据是什么），同一版本只留一条裁决。没配 `PROVIDER_BASE_URL` 的构建里，这两个按钮是灰的——只落在界面上的批准不算数。

## 约束

- 工作台只渲染，不加工数据、不改事实源
- 换数据源不改模型
- 组件测试用夹具，不依赖 `assets/data/`
