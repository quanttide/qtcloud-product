# 实现与设计

## 定位约束

产品数据的只读代理，加一处写入：加载存储 → 整树校验 → 按客户端需求输出 JSON；签核动作受理后写 `signoffs/<id>.json`。不加工、不判定（阶段与门禁结论由 CLI 与 CI 算出）、不持有第二份事实源。

## 存储

```
oss://qtcloud-product-data/     # 版本控制 + SSE-OSS 静态加密
  manifest.json                 # CLI 加工，CI 同步
  products/<唯一命名>.json       # CLI 加工，CI 同步
  release.json                  # gen-versions.mjs 生成，CI 同步
  signoffs/<id>.json            # provider 写入
```

对象布局与 CLI 加工的 `assets/data/` 完全一致，部署时 CI 用 `ossutil cp -r -f`（不带 `--delete`）同步，所以 `signoffs/` 不会被同步覆盖掉。

Store 接口是 `Get` / `List` / `Put`；产品数据只有 CLI 写，服务端只读，`Put` 只用于签核记录。服务端经 RAM 角色（STS 临时凭证）访问，最小权限：本桶 `Get` / `List`，加 `oss:PutObject` 仅限 `signoffs/*`（见 `manifests/terraform/fc.tf`）。

## 代码结构

```
src/provider/
├── cmd/server/main.go          # 入口：配置加载、存储后端选择、启动 HTTP
├── internal/
│   ├── config/config.go        # 环境变量（DATA_DIR/OSS_BUCKET/OSS_ENDPOINT/ENV/PORT/CORS）
│   ├── model/product.go        # 产品数据模型 + 整树校验
│   ├── model/signoff.go        # 签核记录模型 + 校验（打回必须写依据）
│   ├── storage/storage.go      # Store 接口（Get/List/Put）
│   ├── storage/oss.go          # OSS 实现（生产）
│   ├── storage/local.go        # 本地文件系统实现（开发/测试）
│   └── handler/products.go     # 产品数据端点 + 审计
│       handler/releases.go     # 发布状态与签核端点
│       handler/cors.go         # CORS 中间件（放行 GET 与 POST）
├── Dockerfile                  # 多阶段构建，非 root，8080
└── go.mod / go.sum
```

## 部署形态

阿里云函数计算 FC 3.0（custom-container，按调用计费）；OSS 单桶；当前阶段无数据库。网关预留 `api.quanttide.com/qtcloud-product`。

HTTP 触发器的 `methods` 必须含 `POST`（签核动作），只写 `GET` 会让 FC 网关直接挡掉提交——这是上线时最容易漏的一处。

## 演进预留（当前不实现）

| 需求 | 预留方式 |
|---|---|
| 在线写回 | 引入 JWT 验签 + Store 增加 `Put`/`Delete` |
| 私有数据/多团队 | JWT scope 细粒度权限；桶按团队前缀隔离 |
| 独立审计存储 | `audit()` 已集中，可替换输出目标 |
| 配置中心 | `config.Load()` 已集中，可切换来源 |
| 发布事实持久化 | 见 intro 中的待落地说明；届时新增写入侧与发布数据模型 |
