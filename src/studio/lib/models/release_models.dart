/// 工作台的数据模型：只描述「这一版发到哪了」。
///
/// 字段来源是两个仓内事实，不在这里二次定义：
/// - 站（渠道）与状态：`src/lite/src/data/release.json`
/// - 组件版本与阶段：`src/scripts/gen-versions.mjs` 由 `VERSION` 与各 scope 版本文件读出
///
/// 生成器把两者合成 `assets/data/release.json`，工作台只解析与渲染。
library;

/// 发布站（渠道）。
///
/// 站的顺序就是发布顺序（0 → 1 → 2.1 → 2.2）。仓内事实只有「已发 / 未发」两档，
/// 服务端回报的五态线（intake → handed-off → uploading → in-store → downloadable）
/// 还没接通，所以这里不虚构中间态。
class Station {
  /// 发布序号，如 `0` / `2.1`
  final String no;

  final String name;

  /// `done` 已发 / `pending` 未发
  final String state;

  /// 发版日期（月-日），未发为 null
  final String? at;

  const Station({
    required this.no,
    required this.name,
    required this.state,
    this.at,
  });

  bool get done => state == 'done';

  factory Station.fromJson(Map<String, dynamic> json) => Station(
        no: '${json['no']}',
        name: json['name'] as String,
        state: json['state'] as String,
        at: json['at'] as String?,
      );
}

/// 组件（scope）：产品云由五个面组成，每个面各自报版本与阶段。
///
/// 阶段不按版本号推，是人的判断（生成器的 `STAGE_NOTE` 里写着依据）。
class Component {
  final String name;
  final String scope;
  final String version;

  /// 1 设计 / 2 实现 / 3 验收 / 4 上线
  final int stage;

  /// 阶段的依据，如「3 验收 · Flutter 界面代码在，未发布」
  final String note;

  const Component({
    required this.name,
    required this.scope,
    required this.version,
    required this.stage,
    required this.note,
  });

  static const List<String> stageWords = ['设计', '实现', '验收', '上线'];

  /// 阶段词；超出 1-4 时原样显示数字，不猜。
  String get stageWord =>
      stage >= 1 && stage <= stageWords.length ? stageWords[stage - 1] : '$stage';

  bool get online => stage >= stageWords.length;

  factory Component.fromJson(Map<String, dynamic> json) => Component(
        name: json['name'] as String,
        scope: json['scope'] as String,
        version: '${json['ver']}',
        stage: json['stage'] as int,
        note: json['note'] as String? ?? '',
      );
}

/// 这一版的发布现状：站走到了哪、组件到位没有。
class ReleaseOverview {
  /// 产品级版本号（主仓 `VERSION`）
  final String product;

  /// 站状态的更新日期
  final String stationsUpdatedAt;

  final List<Station> stations;

  /// 站状态的备注，如「Linux 两站尚未发；产品云自己还没上应用商店」
  final String stationsNote;

  final List<Component> components;

  const ReleaseOverview({
    required this.product,
    required this.stationsUpdatedAt,
    required this.stations,
    required this.stationsNote,
    required this.components,
  });

  int get doneCount => stations.where((s) => s.done).length;

  List<Station> get pendingStations => [
        for (final station in stations)
          if (!station.done) station,
      ];

  List<Component> get offlineComponents => [
        for (final component in components)
          if (!component.online) component,
      ];

  /// 已发的站名，按发布顺序，用于结论行。
  String get pendingStationNames =>
      [for (final station in pendingStations) station.name].join('、');

  factory ReleaseOverview.fromJson(Map<String, dynamic> json) => ReleaseOverview(
        product: json['product'] as String,
        stationsUpdatedAt: json['stationsUpdatedAt'] as String,
        stations: [
          for (final raw in json['stations'] as List<dynamic>)
            Station.fromJson(raw as Map<String, dynamic>),
        ],
        stationsNote: json['stationsNote'] as String? ?? '',
        components: [
          for (final raw in json['components'] as List<dynamic>)
            Component.fromJson(raw as Map<String, dynamic>),
        ],
      );
}
