# 全局约定

所有命令共享的选项、输出结构与退出码。各域的签名见本目录其余文档。

## 全局选项

| 选项 | 说明 |
|---|---|
| `-h, --help` | 命令帮助 |
| `--version` | 打印版本 |
| `--json` | 机器可读输出（`release` 域已定义，其余域逐步补齐） |

## 退出码

| 码 | 含义 |
|---|---|
| `0` | 成功，或全部检查通过 |
| `1` | 运行错误（文件缺失、认证失败、服务不可用） |
| `2` | 用法错误（未知子命令、缺少必填参数） |
| `3` | 校验未通过（`validate` 出现 `fail`、计划过期、`downloadable=false`） |
| `4` | 守卫拒绝：应由人执行的动作被非交互或自动化身份触发 |

## 机器可读输出

`--json` 输出共享外层结构：

```json
{ "ok": true, "command": "release plan", "version": "v0.3.0",
  "data": { }, "errors": [], "exit_code": 0 }
```

脚本只读 `ok` 与 `exit_code`，不解析文本。

## 命令总表

```text
qtcloud-product requirement list / show / add / edit / remove / status
qtcloud-product story status / map / export
qtcloud-product roadmap status / plan
qtcloud-product release validate / plan / show / apply
qtcloud-product doctor status
qtcloud-product status / audit / help        # 概览与导览
```

各域细节：[requirement](requirement.md) · [story](story.md) · [roadmap](roadmap.md) · [release](release.md) · [doctor](doctor.md)
