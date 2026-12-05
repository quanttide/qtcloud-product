# `doctor` 命令参考

外部工具链诊断。

## `doctor status`

检查并打印外部工具状态。

| 工具 | 用途 |
|---|---|
| git | 仓库读取与工作区检测（`release validate --scope artifact` 用） |
| gh（可选） | 读取 GitHub Release 资产与校验和（`release validate` / `release show` 用） |
