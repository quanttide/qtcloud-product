# 部署与运维

## 本地起一个 `[AI]`

前置：Go 工具链。

```bash
cd src/provider
DATA_DIR=../../assets/data go run ./cmd/server
```

验证：`curl -s localhost:8080/health` 返回 200；`curl -s localhost:8080/manifest` 返回产品清单。

判据：`ENV=prod` 时不允许回落到 `DATA_DIR`，本地调试别设它。

## 生产部署 `[AI]`

推 `provider/*` tag 触发 `.github/workflows/deploy-provider.yml`：构建镜像（Docker Hub 与阿里云 ACR 双通道）→ Terraform apply → 把 `assets/data/` 同步进数据桶。

验证：流水线绿；`curl` 线上 `/health` 200，`/manifest` 与桶内清单一致。

判据：FC 中国区拉不到 Docker Hub 镜像，部署固定指向同地域 ACR；双通道前者只作对外分发。

## 排障

- `/health` 通但 `/manifest` 500：桶里数据被改坏或未同步——先看同步步骤，再看整树校验的报错对象。
- 线上数据比仓库旧：CI 同步只在发布流水线里发生，直接改桶不会自动同步回仓。
- 跨源被浏览器拒：CORS 白名单在配置里，回显规则见 `dev-guide/`。
