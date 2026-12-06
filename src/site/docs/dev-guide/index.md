# 实现与部署

## 脚手架

React 19 + Vite + TypeScript，与 `src/lite` 同构；当前只有首屏。

```
src/site/
├── src/App.tsx        # 首屏（定位一句话 + 入口）
├── src/main.tsx
├── index.html
└── vite.config.ts / vitest.config.ts
```

## 设计

[视觉语言：把主张变成看得见的东西](visual-language.md)——主张到视觉的映射规则与反例。

## 当前状态

首屏已按 [视觉语言](visual-language.md) 落地：一句主张（发布不该每次都从头想一遍）、左边散乱条件收束成右边可调刻度、一条建议句式、四道门（按人分流）。入口链接在桶与子域开通前一律标「即将开放」，不放死链。

## 命令

```bash
npm run dev / build / lint / test / preview
```

## 部署

推 `site/*` tag 触发 `.github/workflows/deploy-site.yml`：构建静态站 → 上传 OSS 桶 `qtcloud-product-site` → 刷新 CDN `product.cloud.quanttide.com`。线上地址 <https://product.cloud.quanttide.com>。

## 约束

- 静态优先：不引入服务端读接口，不做实时状态
- 三分钟原则：陌生人进来三句话内知道这是什么、下一步点哪
- 入口地址单一登记处是 [api-references](../api-references/index.md)，页面与它同批改
- 无障碍与移动优先：官网上很多访客在手机上打开
- 手机优先不是缩字号：56rem 以下三张图各换一份紧凑版重排，字号按 320 单位定，不跟着视口缩到看不见；桌面仍用原图
