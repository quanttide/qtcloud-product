/// 产品档案：产品清单、结构、需求、原型、计划、发布轨道。
///
/// 这些是真实业务数据，原先挂在 lite（餐厅端）上，现在归工作台（厨房端）。
/// 工作台只解析与渲染，不加工、不改写：数据文件在 `assets/data/product/`，
/// 发布轨道（`release.json`）与组件版本（`versions.json`）由 `src/scripts/gen-versions.mjs` 加工。
library;

import 'release_models.dart';

/// 清单上的一行：一个产品。
class ProductEntry {
  final String id;
  final String name;

  const ProductEntry({required this.id, required this.name});

  factory ProductEntry.fromJson(Map<String, dynamic> json) => ProductEntry(
        id: json['id'] as String,
        name: json['name'] as String,
      );
}

/// 组件（一面）：产品由几个面组成，每面各自报版本与阶段。
class ProductPart {
  final String name;
  final String scope;
  final String version;

  /// 1 设计 / 2 实现 / 3 验收 / 4 上线
  final int stage;

  const ProductPart({
    required this.name,
    required this.scope,
    required this.version,
    required this.stage,
  });

  static const List<String> stageWords = ['设计', '实现', '验收', '上线'];

  String get stageWord =>
      stage >= 1 && stage <= stageWords.length ? stageWords[stage - 1] : '$stage';

  factory ProductPart.fromJson(Map<String, dynamic> json) => ProductPart(
        name: json['name'] as String,
        scope: json['scope'] as String,
        version: '${json['ver']}',
        stage: json['stage'] as int,
      );
}

/// 产品自己的版本事实：产品级版本 + 五面各自的版本与阶段。
class ProductVersions {
  final String generatedAt;
  final String product;
  final List<ProductPart> parts;

  const ProductVersions({
    required this.generatedAt,
    required this.product,
    required this.parts,
  });

  /// 一句话结论：谁已经在哪一段、谁还拖着。
  String get verdict {
    if (parts.isEmpty) return '没有组件事实';
    final top = parts.map((p) => p.stage).reduce((a, b) => a > b ? a : b);
    final bottom = parts.map((p) => p.stage).reduce((a, b) => a < b ? a : b);
    if (top == bottom) return '${parts.length} 个组件都在${ProductPart.stageWords[top - 1]}';
    final hi = [for (final p in parts) if (p.stage == top) p.name].join('、');
    final lo = [for (final p in parts) if (p.stage == bottom) p.name].join('、');
    return '$hi已${ProductPart.stageWords[top - 1]}；$lo还在${ProductPart.stageWords[bottom - 1]}';
  }

  factory ProductVersions.fromJson(Map<String, dynamic> json) => ProductVersions(
        generatedAt: json['generatedAt'] as String? ?? '',
        product: json['product'] as String? ?? '',
        parts: [
          for (final raw in json['parts'] as List<dynamic>)
            ProductPart.fromJson(raw as Map<String, dynamic>),
        ],
      );
}

/// 一个任务下的故事。
class TaskItem {
  final String name;
  final List<String> stories;

  const TaskItem({required this.name, required this.stories});

  factory TaskItem.fromJson(Map<String, dynamic> json) => TaskItem(
        name: json['name'] as String,
        stories: [for (final s in json['stories'] as List<dynamic>) '$s'],
      );
}

/// 故事地图上的一个活动。
class Activity {
  final String name;
  final String desc;
  final List<TaskItem> tasks;

  const Activity({required this.name, required this.desc, required this.tasks});

  factory Activity.fromJson(Map<String, dynamic> json) => Activity(
        name: json['name'] as String,
        desc: json['desc'] as String? ?? '',
        tasks: [
          for (final raw in json['tasks'] as List<dynamic>)
            TaskItem.fromJson(raw as Map<String, dynamic>),
        ],
      );
}

/// 需求：用户画像 + 活动/任务/故事三层。
class StoryMap {
  final String portrait;
  final List<Activity> activities;

  const StoryMap({required this.portrait, required this.activities});

  int get taskCount => activities.fold(0, (n, a) => n + a.tasks.length);

  int get storyCount =>
      activities.fold(0, (n, a) => n + a.tasks.fold(0, (k, t) => k + t.stories.length));

  String get verdict => '${activities.length} 个活动、$taskCount 个任务、$storyCount 条故事';

  factory StoryMap.fromJson(Map<String, dynamic> json) => StoryMap(
        portrait: json['portrait'] as String? ?? '',
        activities: [
          for (final raw in json['activities'] as List<dynamic>)
            Activity.fromJson(raw as Map<String, dynamic>),
        ],
      );
}

/// 原型里的一张屏。
class ProtoScreen {
  final String name;
  final String view;

  /// 单开一张页时的地址；没有就是原型页里的锚点
  final String? url;

  const ProtoScreen({required this.name, required this.view, this.url});

  factory ProtoScreen.fromJson(Map<String, dynamic> json) => ProtoScreen(
        name: json['name'] as String,
        view: json['view'] as String,
        url: json['url'] as String?,
      );
}

/// 原型：版本 + 页清单 + 原型页路径。
class PrototypeInfo {
  final String version;
  final String preview;
  final List<ProtoScreen> screens;

  const PrototypeInfo({
    required this.version,
    required this.preview,
    required this.screens,
  });

  String get verdict => '${screens.length} 页，$version';

  factory PrototypeInfo.fromJson(Map<String, dynamic> json) => PrototypeInfo(
        version: json['ver'] as String? ?? '',
        preview: json['preview'] as String? ?? '',
        screens: [
          for (final raw in json['screens'] as List<dynamic>)
            ProtoScreen.fromJson(raw as Map<String, dynamic>),
        ],
      );
}

/// 迭代计划的一段。
class PlanPhase {
  final String name;

  /// `P0` 必做 / `P1` 可延后
  final String priority;
  final String note;

  const PlanPhase({required this.name, required this.priority, required this.note});

  factory PlanPhase.fromJson(Map<String, dynamic> json) => PlanPhase(
        name: json['name'] as String,
        priority: json['pri'] as String? ?? 'P1',
        note: json['note'] as String? ?? '',
      );
}

/// 迭代计划快照。
class PlanInfo {
  final String updatedAt;
  final List<PlanPhase> phases;

  /// 卡在别人那里的那一项（如等支付云）
  final String pending;

  const PlanInfo({required this.updatedAt, required this.phases, required this.pending});

  int get p0Count => phases.where((p) => p.priority == 'P0').length;

  String get verdict => '${phases.length} 个阶段 · $p0Count 个 P0';

  factory PlanInfo.fromJson(Map<String, dynamic> json) => PlanInfo(
        updatedAt: json['updatedAt'] as String? ?? '',
        phases: [
          for (final raw in json['phases'] as List<dynamic>)
            PlanPhase.fromJson(raw as Map<String, dynamic>),
        ],
        pending: json['pending'] as String? ?? '',
      );
}

/// 一个产品的发布轨道。
class StationTrack {
  final String updatedAt;
  final List<Station> stations;
  final String note;

  const StationTrack({required this.updatedAt, required this.stations, required this.note});

  int get doneCount => stations.where((s) => s.done).length;

  String get verdict {
    final left = stations.length - doneCount;
    return left > 0 ? '已发 $doneCount 站，还差 $left 站' : '已发 $doneCount 站';
  }

  factory StationTrack.fromJson(Map<String, dynamic> json) => StationTrack(
        updatedAt: json['updatedAt'] as String? ?? '',
        stations: [
          for (final raw in json['stations'] as List<dynamic>)
            Station.fromJson(raw as Map<String, dynamic>),
        ],
        note: json['note'] as String? ?? '',
      );
}

/// 整份产品档案：清单 + 六份事实，按产品 id 取。
class ProductArchive {
  final List<ProductEntry> products;
  final ProductVersions versions;
  final Map<String, StoryMap> requirements;
  final Map<String, PrototypeInfo> prototypes;
  final Map<String, PlanInfo> plans;
  final Map<String, StationTrack> releases;

  const ProductArchive({
    required this.products,
    required this.versions,
    required this.requirements,
    required this.prototypes,
    required this.plans,
    required this.releases,
  });

  ProductEntry? find(String id) {
    for (final product in products) {
      if (product.id == id) return product;
    }
    return null;
  }

  /// 结构只有产品云自己这一份（组件版本只记本云）。
  bool hasStructure(String id) => id == 'qtcloud-product' && versions.parts.isNotEmpty;
}
