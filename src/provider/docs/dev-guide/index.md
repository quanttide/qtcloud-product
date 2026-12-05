# 实现与设计

## 定位约束

只读数据代理：加载存储 → 整树校验 → 按客户端需求输出 JSON。不加工、不判定、不持有第二份事实源。

## 存储

```
oss://qtcloud-product-data/     # 版本控制 + SSE-OSS 静态加密
  manifest.json
  products/<唯一命名>.json
```

对象布局与 CLI 加工的 `assets/data/` 完全一致，部署时 CI 同步即上线。Store 接口只有 `Get` / `List`；写入方是 CLI。服务端经 RAM 角色（STS 临时凭证）访问，最小权限仅本桶 `Get` / `List`。

## 代码结构

```
src/provider/
├── cmd/server/main.go          # 入口：配置加载、存储后端选择、启动 HTTP
├── internal/
│   ├── config/config.go        # 环境变量（DATA_DIR/OSS_BUCKET/OSS_ENDPOINT/ENV/PORT/CORS）
│   ├── model/product.go        # 数据模型 + 整树校验
│   ├── storage/storage.go      # Store 接口（Get/List）
│   ├── storage/oss.go          # OSS 实现（生产）
│   ├── storage/local.go        # 本地文件系统实现（开发/测试）
│   └── handler/products.go     # REST 处理器 + 审计
│       handler/cors.go         # CORS 中间件
├── Dockerfile                  # 多阶段构建，非 root，8080
└── go.mod / go.sum
```

## 部署形态

阿里云函数计算 FC 3.0（custom-container，按调用计费）；OSS 单桶；当前阶段无数据库。网关预留 `api.quanttide.com/qtcloud-product`。

## 演进预留（当前不实现）

| 需求 | 预留方式 |
|---|---|
| 在线写回 | 引入 JWT 验签 + Store 增加 `Put`/`Delete` |
| 私有数据/多团队 | JWT scope 细粒度权限；桶按团队前缀隔离 |
| 独立审计存储 | `audit()` 已集中，可替换输出目标 |
| 配置中心 | `config.Load()` 已集中，可切换来源 |
| 发布事实持久化 | 见 intro 中的待落地说明；届时新增写入侧与发布数据模型 |
