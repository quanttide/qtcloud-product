# `story` 命令参考

故事地图的三层统计、视图生成与渲染数据导出。

## `story status [--product <id>]`

活动 / 任务 / 故事三层计数。

## `story map [--product <id>]`

生成三层故事地图的文本视图。

## `story export`

```text
qtcloud-product story export [--product <id>]
        [--title <前台标题>] [--tagline <一句话定位>] [--design-idea <设计思路>]
        [--stdout]
```

加工产品档案（provider 的数据源）：

- 更新 `assets/data/products/<id>.json`，只重建故事地图结构（activities / tasks / stories）；人工维护的 `title` / `tagline` / `designIdea` / `mvpLinePosition` 在未显式覆盖时保留
- 同步 `assets/data/manifest.json` 产品清单
- 其他产品文件不受影响
- `--stdout` 只打印，不写文件

`--product` 缺省 `qtcloud-product`。

## 数据流

```text
docs/stories/<产品id>/<活动>/     事实源
        │ requirement 解析
        ▼
结构化用户故事（id/title/activity/task/phase/status）
        │ story export
        ▼
assets/data/products/<id>.json + manifest.json
        │ provider 只读服务
        ▼
GET /products/{name} 返回产品文档
```
