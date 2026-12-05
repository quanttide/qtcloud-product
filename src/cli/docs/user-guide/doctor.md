# 环境诊断：怎么用

## 跑一次 `[AI]`

动作：`qtcloud-product doctor status`

验证：逐项打印 git、gh（可选）、rust、dart 的状态。

判据：`gh` 缺失只影响 `release validate` 里需要读 GitHub Release 资产的项；需求与地图相关命令不受影响。
