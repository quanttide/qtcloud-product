# 跑起来与页面

## 本地跑 `[AI]`

前置：Flutter 3.x + Dart。

```bash
cd src/studio
flutter pub get
flutter run -d chrome        # 或 web-server / 桌面
```

验证：应用起来后能看到产品清单，点进任一产品能看到它的故事地图。

判据：数据来自本地 `assets/data/`（CLI 加工产物）；换成线上数据源要改 `seed_loader` 的来源，模型不用动。

## 页面导航

当前六个页面：需求、验收、看板、运营、规格、产品云。每屏的数据来源与用途见 [实现与设计](../dev-guide/README.md) 的页面清单。

## 构建与测试

```bash
flutter test
flutter build web
```

判据：组件测试使用内置夹具数据，不依赖 `assets/data/` 种子数据。
