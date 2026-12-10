import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:studio/main.dart';
import 'package:studio/models/product_models.dart';
import 'package:studio/models/release_models.dart';

/// 产品档案屏的组件测试：用内置夹具，不依赖 `assets/data/product/*.json`。
/// 数据增删时本测试不受影响；它验的是「档案在界面上有没有按段铺开」。
ProductArchive _fixtureArchive() => ProductArchive(
      products: const [
        ProductEntry(id: 'qtcloud-product', name: '量潮产品云'),
        ProductEntry(id: 'qtclass', name: '量潮课堂'),
      ],
      versions: ProductVersions(
        generatedAt: '2026-12-08T08:04:22.583Z',
        product: '0.1.0-beta.7',
        parts: const [
          ProductPart(name: '官网', scope: 'site', version: '0.1.0-beta.7', stage: 4),
          ProductPart(name: '工作台', scope: 'studio', version: '0.1.0-beta.7', stage: 4),
          ProductPart(name: '服务端', scope: 'provider', version: '0.1.0', stage: 4),
          ProductPart(name: '命令行', scope: 'cli', version: '0.1.0', stage: 2),
          ProductPart(name: '小程序', scope: 'lite', version: '0.1.0-rc.4', stage: 4),
        ],
      ),
      requirements: {
        'qtclass': const StoryMap(
          portrait: '需要按照学习计划系统学习课程、快速进入生产流程的学员',
          activities: [
            Activity(name: '学习计划', desc: '学员按计划学习', tasks: [
              TaskItem(name: '查看学习计划', stories: ['学员要看到一份完整的学习计划']),
            ]),
          ],
        ),
      },
      prototypes: {
        'qtclass': const PrototypeInfo(
          version: 'V2.0',
          preview: 'qtclass/prototype-lite.html',
          screens: [
            ProtoScreen(name: '任务大厅', view: 'p1'),
            ProtoScreen(name: '课堂', view: 'p2'),
          ],
        ),
      },
      plans: {
        'qtclass': const PlanInfo(
          updatedAt: '2026-12-08',
          phases: [
            PlanPhase(name: '登录态铺开', priority: 'P0', note: '登录已上线，铺到全站'),
            PlanPhase(name: '任务大厅', priority: 'P1', note: '任务卡五类字段'),
          ],
          pending: '等支付云：课程价格与报名',
        ),
      },
      releases: {
        'qtcloud-product': const StationTrack(
          updatedAt: '2026-12-05',
          stations: [
            Station(no: '0', name: 'GitHub Release', state: 'done', at: '12-05'),
            Station(no: '1', name: '官网', state: 'done', at: '12-05'),
            Station(no: '2.1', name: 'FlatPark', state: 'pending'),
            Station(no: '2.2', name: 'Snap', state: 'pending'),
          ],
          note: 'Linux 两站尚未发；产品云自己还没上应用商店',
        ),
        'qtclass': const StationTrack(
          updatedAt: '2026-12-07',
          stations: [
            Station(
              no: '1',
              name: '官网',
              state: 'done',
              url: 'https://course.cloud.quanttide.com',
            ),
            Station(
              no: '2',
              name: '学员站',
              state: 'done',
              url: 'https://lite.course.cloud.quanttide.com',
            ),
          ],
          note: '官网与学员站都已发到 Web',
        ),
      },
    );

ReleaseOverview _fixtureOverview() => ReleaseOverview(
      product: '0.1.0-beta.7',
      stationsUpdatedAt: '2026-12-05',
      stations: const [
        Station(no: '0', name: 'GitHub Release', state: 'done', at: '12-05'),
        Station(no: '1', name: '官网', state: 'done', at: '12-05'),
        Station(no: '2.1', name: 'FlatPark', state: 'pending'),
        Station(no: '2.2', name: 'Snap', state: 'pending'),
      ],
      stationsNote: 'Linux 两站尚未发；产品云自己还没上应用商店',
      components: const [
        Component(name: '官网', scope: 'site', version: '0.1.0-beta.7', stage: 4, note: '4 上线'),
        Component(name: '命令行', scope: 'cli', version: '0.1.0', stage: 2, note: '2 实现'),
      ],
    );

void main() {
  late ProductArchive archive;

  setUp(() {
    archive = _fixtureArchive();
  });

  test('模型：清单、结论句与四段事实都从档案里派生', () {
    expect(archive.products.length, 2);
    expect(archive.releases['qtcloud-product']!.verdict, '已发 2 站，还差 2 站');
    expect(archive.releases['qtclass']!.verdict, '已发 2 站');
    expect(archive.requirements['qtclass']!.verdict, '1 个活动、1 个任务、1 条故事');
    expect(archive.prototypes['qtclass']!.verdict, '2 页，V2.0');
    expect(archive.plans['qtclass']!.verdict, '2 个阶段 · 1 个 P0');
    expect(archive.versions.verdict, '官网、工作台、服务端、小程序已上线；命令行还在实现');
    // 结构只有产品云自己那一份
    expect(archive.hasStructure('qtcloud-product'), isTrue);
    expect(archive.hasStructure('qtclass'), isFalse);
  });

  testWidgets('产品屏：清单带结论句，点一行进详情', (tester) async {
    tester.view.physicalSize = const Size(1280, 860);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(WorkbenchApp(overview: _fixtureOverview(), archive: archive));

    await tester.tap(find.byKey(const Key('nav-products')));
    await tester.pumpAndSettle();

    expect(find.text('2 个产品 · 2 个已排发布'), findsOneWidget);
    expect(find.byKey(const Key('product-qtcloud-product')), findsOneWidget);
    expect(find.byKey(const Key('product-qtclass')), findsOneWidget);
    expect(find.text('已发 2 站，还差 2 站'), findsOneWidget);

    await tester.tap(find.byKey(const Key('product-qtclass')));
    await tester.pumpAndSettle();

    expect(find.text('量潮课堂'), findsWidgets);
  });

  testWidgets('产品详情的产品云：结构与发布情况两段，没有需求与原型', (tester) async {
    tester.view.physicalSize = const Size(1280, 1000);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(WorkbenchApp(overview: _fixtureOverview(), archive: archive));
    await tester.tap(find.byKey(const Key('nav-products')));
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const Key('product-qtcloud-product')));
    await tester.pumpAndSettle();

    expect(find.text('结构'), findsOneWidget);
    expect(find.text('发布情况'), findsOneWidget);
    expect(find.text('需求'), findsNothing);
    expect(find.text('原型'), findsNothing);
    expect(find.byKey(const Key('part-cli')), findsOneWidget);
    expect(find.textContaining('命令行还在实现'), findsOneWidget);
    expect(find.byKey(const Key('station-2.1')), findsOneWidget);
    expect(find.text('已发'), findsNWidgets(2));
    expect(find.text('未发'), findsNWidgets(2));
  });

  testWidgets('产品详情的课堂：需求、原型、计划、发布四段，故事与页都铺开', (tester) async {
    tester.view.physicalSize = const Size(1280, 1400);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(WorkbenchApp(overview: _fixtureOverview(), archive: archive));
    await tester.tap(find.byKey(const Key('nav-products')));
    await tester.pumpAndSettle();
    await tester.tap(find.byKey(const Key('product-qtclass')));
    await tester.pumpAndSettle();

    expect(find.text('需求'), findsOneWidget);
    expect(find.text('原型'), findsOneWidget);
    expect(find.text('计划'), findsOneWidget);
    expect(find.text('发布情况'), findsOneWidget);
    expect(find.text('结构'), findsNothing);

    expect(find.text('1 个活动、1 个任务、1 条故事'), findsOneWidget);
    expect(find.textContaining('快速进入生产流程的学员'), findsOneWidget);
    expect(find.text('学员要看到一份完整的学习计划'), findsOneWidget);

    expect(find.text('2 页，V2.0'), findsOneWidget);
    expect(find.byKey(const Key('proto-p1')), findsOneWidget);
    expect(find.byKey(const Key('open-prototype')), findsOneWidget);

    expect(find.text('2 个阶段 · 1 个 P0'), findsOneWidget);
    expect(find.byKey(const Key('phase-登录态铺开')), findsOneWidget);
    expect(find.textContaining('等支付云'), findsOneWidget);

    expect(find.textContaining('都已发到 Web'), findsOneWidget);
    expect(find.byKey(const Key('station-1')), findsOneWidget);
    expect(find.textContaining('course.cloud.quanttide.com'), findsWidgets);
  });

  testWidgets('档案没载入时产品屏给一句说明，不造假数据', (tester) async {
    tester.view.physicalSize = const Size(1280, 860);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(WorkbenchApp(overview: _fixtureOverview()));
    await tester.tap(find.byKey(const Key('nav-products')));
    await tester.pumpAndSettle();

    expect(find.text('产品档案未载入'), findsOneWidget);
  });
}
