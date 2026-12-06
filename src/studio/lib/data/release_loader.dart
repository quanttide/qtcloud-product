import 'dart:convert';

import 'package:flutter/services.dart' show rootBundle;
import 'package:http/http.dart' as http;

import '../models/release_models.dart';

/// 发布现状与签核动作的数据入口。
///
/// 两个来源，一个顺序：
/// 1. 服务端 `GET /releases/current`（编译期 `--dart-define=PROVIDER_BASE_URL=...` 给出地址）
/// 2. 打包在应用里的 `assets/data/release.json`（离线/服务端不可达时的快照）
///
/// 快照由 `src/scripts/gen-versions.mjs` 生成：站取自 `src/lite/src/data/release.json`，
/// 组件版本与阶段取自各 scope 的版本文件。工作台不加工、不缓存。
///
/// 签核动作（批准 / 打回）只有服务端能受理，写入 `signoffs/<id>.json`；
/// 没有配置服务端地址时按钮不可点——只落在界面上的批准不算数。
const String releaseDataPath = 'assets/data/release.json';

/// 服务端地址（编译期注入；为空表示这一版没接服务端）。
const String providerBaseUrl = String.fromEnvironment('PROVIDER_BASE_URL');

/// 请求超时：工作台宁可退回快照，也不让人盯着转圈。
const Duration _timeout = Duration(seconds: 5);

/// 是否配置了服务端地址。
bool get providerConfigured => providerBaseUrl.isNotEmpty;

/// 加载发布现状：先问服务端，失败退回打包快照。
Future<ReleaseOverview> loadReleaseOverview({
  http.Client? client,
  String? baseUrl,
}) async {
  final base = baseUrl ?? providerBaseUrl;
  if (base.isNotEmpty) {
    try {
      final response = await (client ?? http.Client())
          .get(Uri.parse('$base/releases/current'))
          .timeout(_timeout);
      if (response.statusCode == 200) {
        final json =
            jsonDecode(utf8.decode(response.bodyBytes)) as Map<String, dynamic>;
        return ReleaseOverview.fromJson(json, fromProvider: true);
      }
    } catch (_) {
      // 落到快照，由界面标明来源不是服务端。
    }
  }
  final raw = await rootBundle.loadString(releaseDataPath);
  return ReleaseOverview.fromJson(
    jsonDecode(raw) as Map<String, dynamic>,
  );
}

/// 读签核记录（按时间倒序，服务端已排好）。
Future<List<Signoff>> loadSignoffs({
  required String baseUrl,
  http.Client? client,
}) async {
  final response = await (client ?? http.Client())
      .get(Uri.parse('$baseUrl/releases/signoffs'))
      .timeout(_timeout);
  if (response.statusCode != 200) {
    throw SignoffException('读取签核记录失败（HTTP ${response.statusCode}）');
  }
  final list = jsonDecode(utf8.decode(response.bodyBytes)) as List<dynamic>;
  return [
    for (final raw in list) Signoff.fromJson(raw as Map<String, dynamic>),
  ];
}

/// 提交一次批准或打回。
///
/// 返回结果分三种：写入成功、该版本已有裁决、服务端拒收（校验不过）。
Future<SignoffSubmitResult> submitSignoff({
  required String baseUrl,
  required String version,
  required String action,
  required String actor,
  required String basis,
  http.Client? client,
}) async {
  final http.Response response;
  try {
    response = await (client ?? http.Client())
        .post(
          Uri.parse('$baseUrl/releases/signoffs'),
          headers: const {'Content-Type': 'application/json'},
          body: jsonEncode({
            'version': version,
            'action': action,
            'actor': actor,
            'basis': basis,
          }),
        )
        .timeout(_timeout);
  } catch (e) {
    return SignoffSubmitResult.unreachable('$e');
  }

  final text = utf8.decode(response.bodyBytes);
  final json = text.isEmpty ? null : jsonDecode(text);
  if (response.statusCode == 201 && json is Map<String, dynamic>) {
    return SignoffSubmitResult.created(Signoff.fromJson(json));
  }
  if (response.statusCode == 409 && json is Map<String, dynamic>) {
    final existing = json['existing'];
    return SignoffSubmitResult.conflict(
      existing is Map<String, dynamic> ? Signoff.fromJson(existing) : null,
    );
  }
  return SignoffSubmitResult.rejected(text.trim().isEmpty
      ? 'HTTP ${response.statusCode}'
      : text.trim());
}

/// 读取或提交签核记录失败。
class SignoffException implements Exception {
  final String message;

  SignoffException(this.message);

  @override
  String toString() => message;
}
