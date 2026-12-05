# CHANGELOG

## [0.1.0-alpha.2] - 2026-12-05

### Changed

- 首屏改为图形承担表达：左侧散乱线条与圆点收束成右侧三条可调轨道，「等你点头」为唯一实心金
- 四道门由长句改为图标 + 两三字 + 一行小字（手机 / 桌面 / 脚本 / 接口）
- 正文字数压到原来的三分之一，测试里加了字数上限断言

## [0.1.0-alpha.1] - 2026-12-05

### Added

- 首屏按视觉语言重做：一句主张（发布不该每次都从头想一遍）、左边散乱条件收束成右边可调刻度、一条建议句式、四道门（按人分流到 Lite / 工作台 / 命令行 / 接口）
- 未开通的入口一律标「即将开放」，不放死链
- 视觉规范 `docs/dev-guide/visual-language.md`：主张到视觉的映射规则与反例
## [0.1.0] - 2026-11-04

### Added

- 工程初始化：React 19 + TypeScript + Vite + ESLint + Vitest，脚手架对齐 qtclass-site
- 首屏：定位一句话（产品决策平台）
- 部署工作流 `deploy-site.yml`：`site/*` tag 构建后上传 OSS 桶 `qtcloud-product-site` 并刷新 CDN `product.cloud.quanttide.com`（桶与子域待开通）
