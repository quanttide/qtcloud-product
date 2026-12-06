import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

import '../data/release_loader.dart';
import '../models/release_models.dart';
import '../widgets/conclusion_bar.dart';

/// 下一步屏：下一版该不该发。
///
/// 判断要用的是**计划**——渠道从哪到哪、门禁逐项结论、要人点头的项，
/// 由 `qtcloud-product release plan -out` 算出来（这一链路还没接通）。
///
/// 已经能做的：批准与打回。动作提交给服务端 `POST /releases/signoffs`，
/// 服务端写一条签核记录（哪一版、谁批的、什么时候、依据是什么），
/// 同一版本只留一条裁决。没有配置服务端地址时按钮不可点——
/// 只落在界面上的批准不算数。
class PlanScreen extends StatefulWidget {
  final ReleaseOverview overview;

  /// 服务端地址（测试注入用；默认取编译期注入的 PROVIDER_BASE_URL）
  final String baseUrl;

  final http.Client? client;

  const PlanScreen({
    super.key,
    required this.overview,
    this.baseUrl = providerBaseUrl,
    this.client,
  });

  @override
  State<PlanScreen> createState() => _PlanScreenState();
}

class _PlanScreenState extends State<PlanScreen> {
  /// 这一版的裁决记录；null 表示还没裁决
  Signoff? _signoff;

  bool _loading = false;
  String? _error;

  bool get _configured => widget.baseUrl.isNotEmpty;

  @override
  void initState() {
    super.initState();
    if (_configured) _refresh();
  }

  Future<void> _refresh() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final signoffs =
          await loadSignoffs(baseUrl: widget.baseUrl, client: widget.client);
      final mine = signoffs.where((s) => s.version == widget.overview.product);
      if (!mounted) return;
      setState(() {
        _signoff = mine.isEmpty ? null : mine.first;
        _loading = false;
      });
    } catch (e) {
      if (!mounted) return;
      setState(() {
        _error = '$e';
        _loading = false;
      });
    }
  }

  Future<void> _act(String action) async {
    final actor = TextEditingController();
    final basis = TextEditingController();
    final isReject = action == 'reject';

    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(isReject ? '打回 v${widget.overview.product}' : '批准 v${widget.overview.product}'),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            TextField(
              key: const Key('signoff-actor'),
              controller: actor,
              decoration: const InputDecoration(
                labelText: '署名',
                helperText: '当前没有身份校验，署名自报，记录里原样留痕',
              ),
            ),
            const SizedBox(height: 12),
            TextField(
              key: const Key('signoff-basis'),
              controller: basis,
              minLines: 2,
              maxLines: 4,
              decoration: InputDecoration(
                labelText: isReject ? '打回依据（必填）' : '依据',
                helperText: isReject ? '打回必须写清楚为什么，否则下一个人只能猜' : '可留空',
              ),
            ),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('取消')),
          FilledButton(
            key: const Key('signoff-confirm'),
            onPressed: () => Navigator.pop(context, true),
            child: Text(isReject ? '确认打回' : '确认批准'),
          ),
        ],
      ),
    );
    if (confirmed != true) return;

    final result = await submitSignoff(
      baseUrl: widget.baseUrl,
      version: widget.overview.product,
      action: action,
      actor: actor.text.trim(),
      basis: basis.text.trim(),
      client: widget.client,
    );
    if (!mounted) return;

    if (result.ok) {
      setState(() => _signoff = result.signoff);
      return;
    }
    if (result.conflict) {
      setState(() => _signoff = result.signoff);
    }
    final message = result.conflict
        ? '该版本已有裁决：${result.signoff?.actionWord ?? '已裁决'}（${result.signoff?.actor ?? '未知'}），一版只留一条记录'
        : result.error ?? '提交失败';
    ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
  }

  @override
  Widget build(BuildContext context) {
    final decided = _signoff != null;
    final canAct = _configured && !_loading && !decided;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        ConclusionBar(
          conclusion: _conclusion(),
          detail: _detail(),
          alert: !decided,
        ),
        Expanded(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(24, 20, 24, 24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const SectionTitle(text: '审什么'),
                _Line(
                  title: '计划文件是审批对象',
                  detail: 'release plan -out 写出这一版各渠道从哪到哪、制品的 sha256；'
                      '审的是这份文件，不是一条命令。这一链路还没接通，'
                      '所以现在批的是「这一版发不发」，不是「这份计划对不对」。',
                ),
                _Line(
                  title: '门禁逐项结论',
                  detail: 'artifact / policy / materials 三段，每项 pass、fail 或 skip；'
                      'skip 必须带理由，无理由按 fail 算。',
                ),
                _Line(
                  title: '渠道变更',
                  detail: '每个渠道的 handoff / promote / pin / no-op，'
                      '以及要人点头的 manual 项。',
                ),
                const SizedBox(height: 20),
                const SectionTitle(text: '动作'),
                Row(
                  children: [
                    FilledButton(
                      key: const Key('action-approve'),
                      onPressed: canAct ? () => _act('approve') : null,
                      child: const Text('批准执行'),
                    ),
                    const SizedBox(width: 10),
                    OutlinedButton(
                      key: const Key('action-reject'),
                      onPressed: canAct ? () => _act('reject') : null,
                      child: const Text('打回'),
                    ),
                    if (_configured) ...[
                      const SizedBox(width: 10),
                      IconButton(
                        key: const Key('action-refresh'),
                        tooltip: '重读签核记录',
                        onPressed: _loading ? null : _refresh,
                        icon: const Icon(Icons.refresh, size: 18),
                      ),
                    ],
                  ],
                ),
                const SizedBox(height: 10),
                Text(
                  _actionNote(),
                  key: const Key('action-note'),
                  style: TextStyle(fontSize: 12, color: Colors.grey[600], height: 1.5),
                ),
                const SizedBox(height: 20),
                const SectionTitle(text: '现在能做的'),
                _Line(
                  title: 'qtcloud-product release validate',
                  detail: '配置与材料合法吗：起点、策略、材料三段。',
                ),
                _Line(
                  title: 'qtcloud-product release plan -out plan.json',
                  detail: '要改什么：把计划写进文件，供人审阅或交给 apply。',
                ),
                _Line(
                  title: 'qtcloud-product release show',
                  detail: '现在停在哪：渠道版本、待办、落后差。',
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }

  String _conclusion() {
    if (_error != null) return '签核记录读不到';
    if (_signoff != null) return '这一版${_signoff!.actionWord}';
    if (!_configured) return '未接服务端 · 只能看不能批';
    return '这一版待裁决';
  }

  String _detail() {
    if (_error != null) return _error!;
    if (_signoff != null) {
      final basis = _signoff!.basis.isEmpty ? '' : ' · 依据：${_signoff!.basis}';
      return '${_signoff!.actor} · ${_signoff!.at}$basis';
    }
    if (!_configured) {
      return '工作台读的是打包快照（assets/data/release.json），批准与打回要服务端受理';
    }
    return '服务端未记录这一版的裁决；批或打回都会进签核记录';
  }

  String _actionNote() {
    if (!_configured) {
      return '构建时没给服务端地址（--dart-define=PROVIDER_BASE_URL=...），'
          '按钮不可点。签核记录写在服务端，只落在界面上的批准不算数。';
    }
    if (_signoff != null) {
      return '这一版已经裁决过，一版只留一条签核记录；下一版由新版本号重新开始。';
    }
    return '批准或打回都会写进服务端签核记录（哪一版、谁批的、什么时候、依据是什么）。';
  }
}

class _Line extends StatelessWidget {
  final String title;
  final String detail;

  const _Line({required this.title, required this.detail});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            title,
            style: const TextStyle(fontSize: 13.5, fontWeight: FontWeight.w700),
          ),
          const SizedBox(height: 3),
          Text(
            detail,
            style: TextStyle(fontSize: 12.5, color: Colors.grey[700], height: 1.5),
          ),
        ],
      ),
    );
  }
}
