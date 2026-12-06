import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;

import '../models/release_models.dart';

/// 发布现状的数据入口。
///
/// `assets/data/release.json` 由 `src/scripts/gen-versions.mjs` 生成：
/// 站取自 `src/lite/src/data/release.json`，组件版本与阶段取自各 scope 的版本文件。
/// 事实只有一处，工作台不加工、不缓存。
///
/// 换数据源（服务端 `GET /releases/current`）时只改本文件的读取方式，模型不动。
const String releaseDataPath = 'assets/data/release.json';

Future<ReleaseOverview> loadReleaseOverview() async {
  final raw = await rootBundle.loadString(releaseDataPath);
  return ReleaseOverview.fromJson(jsonDecode(raw) as Map<String, dynamic>);
}
