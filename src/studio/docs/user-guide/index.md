# 把工作台跑起来、看懂三屏

## 跑起来

前置：Flutter 3.x + Dart。

```bash
cd src/studio
flutter pub get
flutter run -d chrome
```

验证：应用起来后能看到三屏导航（发布 / 未到位 / 下一步），首屏结论行是「2/4 站已发」。

判据：数据来自本地 `assets/data/release.json`；换数据源只改 `lib/data/release_loader.dart` 的读取方式，模型不动。

## 三屏怎么看

### 发布：发出去没有、发得怎么样

顶部结论行给两个数：几站已发、哪几站未发。下面按发布顺序列四站（0 GitHub Release → 1 官网 → 2.1 FlatPark → 2.2 Snap），已发的带日期，未发的状态是「未发」。

判据：**「已发」不等于「商店能下载」**。底部备注说明当前卡在哪一步，读状态别只看站数。

### 未到位：卡在谁那里

两段事实：未发的站、未上线的组件（阶段不到「上线」的）。组件那一行给出的阶段依据是人的判断，不按版本号推。

判据：这一屏只列事实，不排优先级。

### 下一步：下一版该不该发

写清三件事：审的是**计划文件**（不是一条命令）、门禁逐项结论（`pass` / `fail` / `skip`，`skip` 必须带理由）、渠道变更（`handoff` / `promote` / `pin` / `no-op`）。

动作两个：批准执行、打回。**现在都不可点**——服务端还没受理动作，批准要写进签核记录才算数，界面上的点击不算。

底部「现在能做的」指到命令行三条只读命令：`release validate` / `release plan -out` / `release show`。

## 构建与测试

```bash
flutter test
flutter build web
```

判据：组件测试用内置夹具，不依赖 `assets/data/release.json`；站或组件增删时测试不受影响。
