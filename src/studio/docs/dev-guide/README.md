# 实现与设计

## 代码结构

```
src/studio/
├── lib/
│   ├── main.dart              # 入口：加载种子数据后渲染
│   ├── data/seed_loader.dart  # 数据加载：本地 assets 或服务端
│   ├── models/                # 数据模型（与 provider 契约一致）
│   └── screens/               # 六个页面
├── assets/data/               # 种子数据（CLI 加工，本仓事实源之一）
├── doc/ → docs/dev-guide/     # 设计笔记（已迁入本目录）
└── test/                      # 组件测试（内置夹具）
```

## 页面清单

| 页面 | 文件 | 数据来源 |
|---|---|---|
| 需求 | `screens/requirement_screen.dart` | 故事地图 |
| 规格 | `screens/specification_screen.dart` | 故事地图 |
| 验收 | `screens/acceptance_screen.dart` | 故事地图 |
| 看板 | `screens/kanban_screen.dart` | 故事地图 |
| 运营 | `screens/operations_screen.dart` | 故事地图 |
| 产品云 | `screens/product_cloud_screen.dart` | 产品清单 |

## 设计笔记

- [数据模型设计](models/story_mapping_models.md)：故事映射的数据结构（代码位于 `lib/models/story_map_models.dart`）
- [组件设计](widgets/story_mapping.md)：二维矩阵 + Flex colspan 的组件树
- [需求屏设计](screens/requirement_screen.md)：用户故事地图页面的布局与交互

## 约束

- 工作台只渲染，不加工数据、不改事实源
- 数据模型与服务端契约一致，换来源不改模型
- 组件测试用夹具，不依赖种子数据
