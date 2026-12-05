# 环境诊断模块（doctor）

## 职责

检查外部工具链状态，输出诊断报告。

## 命令

```bash
qtcloud-product doctor status                 # 检查外部工具链
```

## 依赖的工具链

| 工具 | 用途 |
|------|------|
| git | 仓库读取与工作区检测（`release validate --scope artifact` 用） |
| gh（可选） | 读取 GitHub Release 资产与校验和（`release validate` / `release show` 用） |
