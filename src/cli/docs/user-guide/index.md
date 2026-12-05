# 上手

四步能从零到跑通这一套。

## 1. 装 `[AI]`

前置：Rust 工具链（`rustup` + `cargo`）、git；`gh` 可选（读 GitHub Release 资产时需要）。

```bash
cargo install --path src/cli
```

验证：`qtcloud-product --version` 有输出。

## 2. 认清五个域 `[AI]`

```bash
qtcloud-product help          # 按域列出命令
qtcloud-product release --help
```

验证：`help` 里五个域都在，且每个域的 `--help` 都能打印。

## 3. 管需求 `[AI]`

```bash
qtcloud-product requirement list
qtcloud-product requirement add --title "编辑用户故事" --activity user_story --phase mvp
qtcloud-product requirement status
```

验证：`list` 能看到刚加的故事；`status` 的三层计数变了。

## 4. 出地图与计划 `[AI]`

```bash
qtcloud-product story status
qtcloud-product story export                # 写 assets/data/ 渲染数据
qtcloud-product roadmap plan --output docs/dev-guide/prd/stories/roadmaps/README.md
```

验证：`assets/data/products/<id>.json` 结构被重建、人工维护的字段保留；`manifest.json` 含本产品。

## 5. 诊断环境 `[AI]`

```bash
qtcloud-product doctor status
```

验证：git 可用；gh 缺省不影响需求与地图相关命令。

各域的操作细节：[需求梳理](requirement.md) · [故事地图](story.md) · [版本计划](roadmap.md) · [环境诊断](doctor.md)

发布域的操作不在本目录——它的正本是仓根 [docs/user-guide/release.md](../../../../docs/user-guide/release.md)。
