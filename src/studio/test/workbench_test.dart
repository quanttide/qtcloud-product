import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

import 'package:studio/main.dart';
import 'package:studio/models/release_models.dart';
import 'package:studio/screens/plan_screen.dart';

/// 组件测试使用内置夹具，不依赖 `assets/data/release.json`。
/// 站或组件增删时本测试不受影响。
void main() {
  late ReleaseOverview overview;

  setUp(() {
    overview = _fixtureOverview();
  });

  test('模型：从生成器输出解析站与组件，未发/未上线各自派生', () {
    expect(overview.product, '0.1.0-beta.5');
    expect(overview.stations.length, 4);
    expect(overview.doneCount, 2);
    expect([for (final s in overview.pendingStations) s.no], ['2.1', '2.2']);
    expect(overview.pendingStationNames, 'FlatPark、Snap');

    // 组件阶段词与上线判据（stage 4 才算上线）
    expect([for (final c in overview.components) c.stageWord],
        ['上线', '验收', '实现']);
    expect([for (final c in overview.offlineComponents) c.scope],
        ['provider', 'cli']);
  });

  test('模型：阶段超出 1-4 时原样显示数字，不猜阶段词', () {
    const c = Component(
        name: '新面', scope: 'new', version: '0.1.0', stage: 9, note: '');
    expect(c.stageWord, '9');
    expect(c.online, isTrue);
  });

  test('生成器 payload 可直接解析（字段与 gen-versions.mjs 对齐）', () {
    final parsed = ReleaseOverview.fromJson(
        jsonDecode(_fixtureJson) as Map<String, dynamic>);
    expect(parsed.stationsUpdatedAt, '2026-12-05');
    expect(parsed.stationsNote, isNotEmpty);
    expect(parsed.components.first.note, startsWith('4 上线'));
  });

  testWidgets('发布屏：结论行给站数与未发站，四站逐行列出', (tester) async {
    tester.view.physicalSize = const Size(1280, 860);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(WorkbenchApp(overview: overview));

    expect(find.text('量潮产品云'), findsOneWidget);
    expect(find.text('v0.1.0-beta.5'), findsOneWidget);
    expect(find.text('2/4 站已发'), findsOneWidget);
    expect(find.text('未发：FlatPark、Snap'), findsOneWidget);

    // 四站都在，已发带日期、未发写「未发」
    for (final no in ['0', '1', '2.1', '2.2']) {
      expect(find.byKey(Key('station-$no')), findsOneWidget);
    }
    expect(find.text('GitHub Release'), findsOneWidget);
    expect(find.text('未发'), findsNWidgets(2)); // 两站各一个状态胶囊
    expect(find.textContaining('Linux 两站尚未发'), findsOneWidget);
  });

  testWidgets('未到位屏：未发的站与未上线的组件各列一段', (tester) async {
    tester.view.physicalSize = const Size(1280, 860);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(WorkbenchApp(overview: overview));

    await tester.tap(find.byKey(const Key('nav-gaps')));
    await tester.pumpAndSettle();

    expect(find.text('2 站未发 · 2 个组件未上线'), findsOneWidget);
    expect(find.byKey(const Key('gap-station-2.1')), findsOneWidget);
    expect(find.byKey(const Key('gap-station-2.2')), findsOneWidget);
    expect(find.text('2.1 · FlatPark'), findsOneWidget);

    // 未上线组件：带阶段词与阶段依据
    expect(find.byKey(const Key('gap-component-provider')), findsOneWidget);
    expect(find.byKey(const Key('gap-component-cli')), findsOneWidget);
    expect(find.text('服务端 0.1.0'), findsOneWidget);
    expect(find.textContaining('Go handler 与测试在'), findsOneWidget);
    // 已上线的官网不列
    expect(find.byKey(const Key('gap-component-site')), findsNothing);
  });

  testWidgets('下一步屏：没配服务端地址时按钮不可点，并说明原因', (tester) async {
    tester.view.physicalSize = const Size(1280, 860);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(WorkbenchApp(overview: overview));

    await tester.tap(find.byKey(const Key('nav-plan')));
    await tester.pumpAndSettle();

    expect(find.text('未接服务端 · 只能看不能批'), findsOneWidget);
    expect(find.text('计划文件是审批对象'), findsOneWidget);
    expect(find.textContaining('skip 必须带理由'), findsOneWidget);
    expect(find.textContaining('release plan -out'), findsWidgets);

    // 没配服务端地址：按钮在、不可点
    final approve = tester.widget<FilledButton>(
        find.byKey(const Key('action-approve')));
    final reject = tester.widget<OutlinedButton>(
        find.byKey(const Key('action-reject')));
    expect(approve.onPressed, isNull);
    expect(reject.onPressed, isNull);
    expect(find.textContaining('按钮不可点'), findsOneWidget);
    expect(find.text('只读快照 · 未接服务端'), findsOneWidget);
  });

  testWidgets('下一步屏：配了服务端可批准，提交后显示已批准与署名', (tester) async {
    tester.view.physicalSize = const Size(1280, 860);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    final client = MockClient((request) async {
      if (request.method == 'GET' && request.url.path == '/releases/signoffs') {
        return http.Response('[]', 200, headers: _json);
      }
      if (request.method == 'POST' && request.url.path == '/releases/signoffs') {
        final body = jsonDecode(request.body) as Map<String, dynamic>;
        return http.Response(
          jsonEncode({
            'id': '20261206T090000Z-${body['version']}-${body['action']}',
            'version': body['version'],
            'action': body['action'],
            'actor': body['actor'],
            'at': '2026-12-06T09:00:00.000Z',
            'basis': body['basis'],
          }),
          201,
          headers: _json,
        );
      }
      return http.Response('not found', 404);
    });

    await tester.pumpWidget(MaterialApp(
      home: Scaffold(
        body: PlanScreen(
          overview: overview,
          baseUrl: 'https://provider.test',
          client: client,
        ),
      ),
    ));
    await tester.pumpAndSettle();

    expect(find.text('这一版待裁决'), findsOneWidget);
    final approve = tester.widget<FilledButton>(
        find.byKey(const Key('action-approve')));
    expect(approve.onPressed, isNotNull);

    await tester.tap(find.byKey(const Key('action-approve')));
    await tester.pumpAndSettle();
    await tester.enterText(find.byKey(const Key('signoff-actor')), '郭');
    await tester.enterText(find.byKey(const Key('signoff-basis')), '三站 200');
    await tester.tap(find.byKey(const Key('signoff-confirm')));
    await tester.pumpAndSettle();

    expect(find.text('这一版已批准'), findsOneWidget);
    expect(find.textContaining('郭 · 2026-12-06T09:00:00.000Z'), findsOneWidget);
    // 裁决后按钮不再可点：一版只留一条记录
    expect(
      tester
          .widget<FilledButton>(find.byKey(const Key('action-approve')))
          .onPressed,
      isNull,
    );
  });

  testWidgets('下一步屏：该版本已有裁决时按钮不可点并显示已有裁决', (tester) async {
    tester.view.physicalSize = const Size(1280, 860);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    final client = MockClient((request) async => http.Response(
          jsonEncode([
            {
              'id': '20261206T090000Z-0.1.0-beta.5-reject',
              'version': '0.1.0-beta.5',
              'action': 'reject',
              'actor': '郭',
              'at': '2026-12-06T09:00:00.000Z',
              'basis': '两站未发，不该算这一版',
            }
          ]),
          200,
          headers: _json,
        ));

    await tester.pumpWidget(MaterialApp(
      home: Scaffold(
        body: PlanScreen(
          overview: overview,
          baseUrl: 'https://provider.test',
          client: client,
        ),
      ),
    ));
    await tester.pumpAndSettle();

    expect(find.text('这一版已打回'), findsOneWidget);
    expect(find.textContaining('两站未发，不该算这一版'), findsOneWidget);
    expect(
      tester
          .widget<OutlinedButton>(find.byKey(const Key('action-reject')))
          .onPressed,
      isNull,
    );
  });
}

const Map<String, String> _json = {'content-type': 'application/json; charset=utf-8'};

/// 夹具：与 `gen-versions.mjs` 输出的 `assets/data/release.json` 同构。
const String _fixtureJson = '''
{
  "product": "0.1.0-beta.5",
  "stationsUpdatedAt": "2026-12-05",
  "stations": [
    {"no": "0", "name": "GitHub Release", "state": "done", "at": "12-05"},
    {"no": "1", "name": "官网", "state": "done", "at": "12-05"},
    {"no": "2.1", "name": "FlatPark", "state": "pending", "at": null},
    {"no": "2.2", "name": "Snap", "state": "pending", "at": null}
  ],
  "stationsNote": "Linux 两站尚未发；产品云自己还没上应用商店",
  "components": [
    {"name": "官网", "scope": "site", "ver": "0.1.0-beta.5", "stage": 4, "note": "4 上线 · 有线上地址"},
    {"name": "服务端", "scope": "provider", "ver": "0.1.0", "stage": 3, "note": "3 验收 · Go handler 与测试在，未部署"},
    {"name": "命令行", "scope": "cli", "ver": "0.1.0", "stage": 2, "note": "2 实现 · release 四动词调用即返回「尚未实现」"}
  ]
}
''';

ReleaseOverview _fixtureOverview() =>
    ReleaseOverview.fromJson(jsonDecode(_fixtureJson) as Map<String, dynamic>);
