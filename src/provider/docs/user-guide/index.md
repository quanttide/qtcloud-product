# 部署与运维

## 本地起一个 `[AI]`

前置：Go 工具链。

```bash
cd src/provider
DATA_DIR=../../assets/data go run ./cmd/server
```

验证：`curl -s localhost:8080/healthz` 返回 200；`curl -s localhost:8080/manifest` 返回产品清单；`curl -s localhost:8080/releases/current` 返回发布状态。

本地试签核（会往 `assets/data/signoffs/` 写文件，试完删掉）：

```bash
curl -s -X POST localhost:8080/releases/signoffs \
  -H 'Content-Type: application/json' \
  -d '{"version":"0.1.0-beta.6","action":"approve","actor":"郭","basis":"三站 200"}'
```

判据：`ENV=prod` 时不允许回落到 `DATA_DIR`，本地调试别设它。

## 线上

`https://qtclouduct-prod-bongtrosfa.cn-hangzhou.fcapp.run`（FC 3.0 HTTP 触发器直连，未接正式网关）。

验证：`curl -s <地址>/healthz` 返回 200；`curl -s <地址>/releases/current` 返回当前发布状态。

判据：工作台的 `PROVIDER_BASE_URL` 就是这个地址；换地址要同时改 `.github/workflows/deploy-studio.yml` 的 env 并重发工作台。

## 生产部署 `[AI]`

推 `provider/*` tag 触发 `.github/workflows/deploy-provider.yml`：构建镜像（Docker Hub 与阿里云 ACR 双通道）→ Terraform apply → 把 `assets/data/` 同步进数据桶。

验证：流水线绿；`curl` 线上 `/healthz` 200，`/manifest` 与桶内清单一致。

判据：FC 中国区拉不到 Docker Hub 镜像，部署固定指向同地域 ACR；双通道前者只作对外分发。

## 排障

- `/healthz` 通但 `/manifest` 500：桶里数据被改坏或未同步——先看同步步骤，再看整树校验的报错对象。
- 线上数据比仓库旧：CI 同步只在发布流水线里发生，直接改桶不会自动同步回仓。
- 跨源被浏览器拒：CORS 白名单在配置里，回显规则见 `dev-guide/`。
- 提交签核报 403 / 405：先看 FC 触发器 `methods` 有没有 `POST`，再看 `curl /releases/signoffs`；报 500 且日志写 AccessDenied，是 RAM 策略缺 `oss:PutObject` on `signoffs/*`。
