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

  /// 站的线上地址（有了就给地址，代替日期）
  final String? url;

  const Station({
    required this.no,
    required this.name,
    required this.state,
    this.at,
    this.url,
  });

  bool get done => state == 'done';

  factory Station.fromJson(Map<String, dynamic> json) => Station(
        no: '${json['no']}',
        name: json['name'] as String,
        state: json['state'] as String,
        at: json['at'] as String?,
        url: json['url'] as String?,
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

  /// 数据来自服务端（true）还是打包快照（false）。
  final bool fromProvider;

  const ReleaseOverview({
    required this.product,
    required this.stationsUpdatedAt,
    required this.stations,
    required this.stationsNote,
    required this.components,
    this.fromProvider = false,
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

  factory ReleaseOverview.fromJson(
    Map<String, dynamic> json, {
    bool fromProvider = false,
  }) =>
      ReleaseOverview(
        fromProvider: fromProvider,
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

/// 一次签核：哪一版、谁批的、什么时候、依据是什么。
///
/// 记录由服务端写入（`at` 与 `id` 由服务端生成），工作台只读与提交。
class Signoff {
  final String id;

  /// 被裁决的版本号，如 `0.1.0-beta.6`
  final String version;

  /// `approve` 批准 / `reject` 打回
  final String action;

  /// 署名（当前无身份校验，自报）
  final String actor;

  /// 服务端写入时间（RFC3339，带毫秒）
  final String at;

  /// 依据；打回必填
  final String basis;

  const Signoff({
    required this.id,
    required this.version,
    required this.action,
    required this.actor,
    required this.at,
    required this.basis,
  });

  bool get approved => action == 'approve';

  String get actionWord => approved ? '已批准' : '已打回';

  factory Signoff.fromJson(Map<String, dynamic> json) => Signoff(
        id: '${json['id']}',
        version: '${json['version']}',
        action: '${json['action']}',
        actor: '${json['actor']}',
        at: '${json['at']}',
        basis: json['basis'] as String? ?? '',
      );
}

/// 提交签核的结果。
class SignoffSubmitResult {
  /// 写入成功的那条记录；冲突时是已有记录（可能为 null）
  final Signoff? signoff;

  /// 冲突：该版本已有裁决
  final bool conflict;

  /// 服务端不可达
  final bool unreachableFailure;

  /// 拒收原因（校验不过或网络错误）
  final String? error;

  const SignoffSubmitResult._({
    this.signoff,
    this.conflict = false,
    this.unreachableFailure = false,
    this.error,
  });

  factory SignoffSubmitResult.created(Signoff signoff) =>
      SignoffSubmitResult._(signoff: signoff);

  factory SignoffSubmitResult.conflict(Signoff? existing) =>
      SignoffSubmitResult._(signoff: existing, conflict: true);

  factory SignoffSubmitResult.rejected(String message) =>
      SignoffSubmitResult._(error: message);

  factory SignoffSubmitResult.unreachable(String message) =>
      SignoffSubmitResult._(error: '服务端不可达：$message', unreachableFailure: true);

  bool get ok => error == null && !conflict;
}
