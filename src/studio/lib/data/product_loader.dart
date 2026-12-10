import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;

import '../models/product_models.dart';

/// 产品档案的数据入口。
///
/// 六份文件都在 `assets/data/product/`，随应用打包（真实业务数据，从 lite 迁来）：
/// - `products.json` 清单
/// - `versions.json` 组件版本与阶段（`src/scripts/gen-versions.mjs` 生成）
/// - `requirement.json` 故事地图
/// - `prototype.json` 原型页清单
/// - `plan.json` 迭代计划快照
/// - `release.json` 发布轨道（同一份文件也供生成器出工作台的发布现状）
///
/// 工作台不加工、不缓存：要改就改数据文件，或跑生成器重新加工。
const String _dir = 'assets/data/product';

/// 读一份 JSON；测试可注入自己的读取函数，不碰 assets。
Future<ProductArchive> loadProductArchive({
  Future<String> Function(String path)? read,
}) async {
  final readString = read ?? rootBundle.loadString;

  Future<Map<String, dynamic>> json(String name) async =>
      jsonDecode(await readString('$_dir/$name')) as Map<String, dynamic>;

  final products = jsonDecode(await readString('$_dir/products.json')) as List<dynamic>;

  final requirements = await json('requirement.json');
  final prototypes = await json('prototype.json');
  final plans = await json('plan.json');
  final releases = await json('release.json');

  return ProductArchive(
    products: [
      for (final raw in products) ProductEntry.fromJson(raw as Map<String, dynamic>),
    ],
    versions: ProductVersions.fromJson(await json('versions.json')),
    requirements: {
      for (final entry in requirements.entries)
        entry.key: StoryMap.fromJson(entry.value as Map<String, dynamic>),
    },
    prototypes: {
      for (final entry in prototypes.entries)
        entry.key: PrototypeInfo.fromJson(entry.value as Map<String, dynamic>),
    },
    plans: {
      for (final entry in plans.entries)
        entry.key: PlanInfo.fromJson(entry.value as Map<String, dynamic>),
    },
    releases: {
      for (final entry in releases.entries)
        entry.key: StationTrack.fromJson(entry.value as Map<String, dynamic>),
    },
  );
}
