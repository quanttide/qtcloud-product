# 量潮产品云工作台（studio）

Flutter 工作台，人的唯一操作面：审计划、批准、打回、补发、回退。三屏回答四问——发出去没有、发得怎么样、卡在谁那里、下一版该不该发。

## 开发

```bash
flutter pub get
flutter run -d chrome   # 本地预览
flutter test            # 组件测试（内置夹具）
flutter build web       # 构建
```

## 数据

先读服务端 `GET /releases/current`，不可达才退回 `assets/data/release.json` 快照。
快照由 `src/scripts/gen-versions.mjs` 生成，勿手改：站取自 `src/lite/src/data/release.json`，
组件版本与阶段取自各 scope 的版本文件。

服务端地址用构建参数给，不给就是纯只读快照（批准/打回按钮不可点）：

```bash
flutter build web --dart-define=PROVIDER_BASE_URL=https://<provider 域名>
```

批准与打回提交到 `POST /releases/signoffs`，服务端写签核记录，一版只留一条裁决。

## 文档

- [工作台是什么](docs/intro/index.md)
- [跑起来与三屏怎么看](docs/user-guide/index.md)
- [数据契约](docs/api-references/index.md)
- [实现与设计](docs/dev-guide/README.md)
