import 'package:flutter/foundation.dart' show kIsWeb;
import 'package:flutter/material.dart';
import 'package:url_launcher/url_launcher.dart';

import '../models/product_models.dart';
import '../widgets/conclusion_bar.dart';

/// 一个产品一页读完：结构、需求、原型、计划、发布情况。
///
/// 这五段原先整份挂在 lite 上（餐厅端摆厨房的图纸与排期）。现在归工作台：
/// 数据是真实业务数据，来自 `assets/data/product/`，本页只排版与跳转。
class ProductDetailScreen extends StatelessWidget {
  final ProductArchive archive;
  final ProductEntry product;

  const ProductDetailScreen({super.key, required this.archive, required this.product});

  @override
  Widget build(BuildContext context) {
    final track = archive.releases[product.id];
    final map = archive.requirements[product.id];
    final proto = archive.prototypes[product.id];
    final plan = archive.plans[product.id];

    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF2C3E50),
        foregroundColor: Colors.white,
        title: Text(
          product.name,
          style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w800),
        ),
        bottom: PreferredSize(
          preferredSize: const Size.fromHeight(28),
          child: Align(
            alignment: Alignment.centerLeft,
            child: Padding(
              padding: const EdgeInsets.fromLTRB(16, 0, 16, 10),
              child: Text(
                track?.verdict ?? '还没排发布',
                style: const TextStyle(fontSize: 12, color: Colors.white70),
              ),
            ),
          ),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(24, 16, 24, 32),
        children: [
          if (archive.hasStructure(product.id)) _Structure(versions: archive.versions),
          if (map != null) _Requirement(map: map),
          if (proto != null) _Prototype(proto: proto),
          if (plan != null) _Plan(plan: plan),
          if (track != null) _Release(track: track),
        ],
      ),
    );
  }
}

/// 每一段的壳：标题 + 一句话结论 + 内容。
class _Section extends StatelessWidget {
  final String name;
  final String verdict;
  final Widget child;

  const _Section({required this.name, required this.verdict, required this.child});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SectionTitle(text: name, trailing: verdict),
          const Divider(height: 16, color: Color(0xFFF1EEE6)),
          child,
        ],
      ),
    );
  }
}

class _Structure extends StatelessWidget {
  final ProductVersions versions;

  const _Structure({required this.versions});

  @override
  Widget build(BuildContext context) {
    return _Section(
      name: '结构',
      verdict: versions.verdict,
      child: Column(
        children: [
          for (final part in versions.parts)
            Padding(
              key: Key('part-${part.scope}'),
              padding: const EdgeInsets.symmetric(vertical: 6),
              child: Row(
                children: [
                  Expanded(
                    child: Text(
                      part.name,
                      style: const TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: Color(0xFF2B332F),
                      ),
                    ),
                  ),
                  Text(
                    part.version,
                    style: const TextStyle(fontSize: 11, color: Color(0xFFB3ACA0)),
                  ),
                  const SizedBox(width: 12),
                  _StageDots(stage: part.stage),
                  const SizedBox(width: 8),
                  SizedBox(
                    width: 34,
                    child: Text(
                      part.stageWord,
                      textAlign: TextAlign.right,
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        color: Color(0xFF9A9384),
                      ),
                    ),
                  ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

/// 四点阵：走到第几段就实到第几段。
class _StageDots extends StatelessWidget {
  final int stage;

  const _StageDots({required this.stage});

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        for (var i = 0; i < 4; i++)
          Container(
            margin: const EdgeInsets.only(left: 3),
            width: 7,
            height: 7,
            decoration: BoxDecoration(
              shape: BoxShape.circle,
              color: i < stage ? const Color(0xFFC2B087) : const Color(0xFFEEEAE0),
            ),
          ),
      ],
    );
  }
}

class _Requirement extends StatelessWidget {
  final StoryMap map;

  const _Requirement({required this.map});

  @override
  Widget build(BuildContext context) {
    return _Section(
      name: '需求',
      verdict: map.verdict,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(12),
            decoration: const BoxDecoration(
              color: Color(0xFFFBF9F3),
              border: Border(left: BorderSide(color: Color(0xFFD8CBA7), width: 3)),
            ),
            child: Text(
              map.portrait,
              style: const TextStyle(fontSize: 12, height: 1.6, color: Color(0xFF6F7A72)),
            ),
          ),
          for (final activity in map.activities)
            Padding(
              key: Key('activity-${activity.name}'),
              padding: const EdgeInsets.only(top: 14),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    activity.name,
                    style: const TextStyle(
                      fontSize: 14,
                      fontWeight: FontWeight.w800,
                      color: Color(0xFF2B332F),
                    ),
                  ),
                  if (activity.desc.isNotEmpty)
                    Padding(
                      padding: const EdgeInsets.only(top: 4),
                      child: Text(
                        activity.desc,
                        style: const TextStyle(fontSize: 12, height: 1.6, color: Color(0xFF8B8574)),
                      ),
                    ),
                  for (final task in activity.tasks)
                    Padding(
                      padding: const EdgeInsets.only(top: 10, left: 10),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            task.name,
                            style: const TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: Color(0xFF4B554F),
                            ),
                          ),
                          for (final story in task.stories)
                            Padding(
                              padding: const EdgeInsets.only(top: 3),
                              child: Row(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  const Padding(
                                    padding: EdgeInsets.only(top: 6, right: 6),
                                    child: Icon(Icons.circle, size: 4, color: Color(0xFFD8CBA7)),
                                  ),
                                  Expanded(
                                    child: Text(
                                      story,
                                      style: const TextStyle(
                                        fontSize: 12,
                                        height: 1.55,
                                        color: Color(0xFF5B655F),
                                      ),
                                    ),
                                  ),
                                ],
                              ),
                            ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
        ],
      ),
    );
  }
}

class _Prototype extends StatelessWidget {
  final PrototypeInfo proto;

  const _Prototype({required this.proto});

  /// 原型页随 Web 版发布：相对产物根取 `assets/assets/prototype/...`。
  Future<void> _open(BuildContext context, ProtoScreen? screen) async {
    if (!kIsWeb) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('原型页只随 Web 版发布，桌面版请开工作台网页')),
      );
      return;
    }
    final anchor = screen == null ? '' : '#${screen.view}';
    final target = Uri.base.resolve('assets/assets/prototype/${proto.preview}$anchor');
    try {
      await launchUrl(target);
    } catch (_) {
      if (context.mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('打不开原型页：$target')),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return _Section(
      name: '原型',
      verdict: proto.verdict,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (final screen in proto.screens)
            InkWell(
              key: Key('proto-${screen.view}'),
              onTap: () => _open(context, screen),
              child: Padding(
                padding: const EdgeInsets.symmetric(vertical: 7),
                child: Row(
                  children: [
                    Expanded(
                      child: Text(
                        screen.name,
                        style: const TextStyle(
                          fontSize: 13,
                          fontWeight: FontWeight.w700,
                          color: Color(0xFF2B332F),
                        ),
                      ),
                    ),
                    Text(
                      screen.view,
                      style: const TextStyle(fontSize: 11, color: Color(0xFFB3ACA0)),
                    ),
                    const SizedBox(width: 8),
                    const Icon(Icons.open_in_new, size: 14, color: Color(0xFFC0B190)),
                  ],
                ),
              ),
            ),
          const SizedBox(height: 8),
          TextButton.icon(
            key: const Key('open-prototype'),
            onPressed: () => _open(context, null),
            icon: const Icon(Icons.chevron_right, size: 18),
            label: const Text('看原型'),
          ),
        ],
      ),
    );
  }
}

class _Plan extends StatelessWidget {
  final PlanInfo plan;

  const _Plan({required this.plan});

  @override
  Widget build(BuildContext context) {
    return _Section(
      name: '计划',
      verdict: plan.verdict,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (final phase in plan.phases)
            Padding(
              key: Key('phase-${phase.name}'),
              padding: const EdgeInsets.symmetric(vertical: 6),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Container(
                    margin: const EdgeInsets.only(right: 8, top: 1),
                    padding: const EdgeInsets.symmetric(horizontal: 5, vertical: 2),
                    decoration: BoxDecoration(
                      color: phase.priority == 'P0'
                          ? const Color(0xFFF7F3E9)
                          : const Color(0xFFF1EEE6),
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      phase.priority,
                      style: TextStyle(
                        fontSize: 10,
                        fontWeight: FontWeight.w800,
                        color: phase.priority == 'P0'
                            ? const Color(0xFF8A6F34)
                            : const Color(0xFF9A9384),
                      ),
                    ),
                  ),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          phase.name,
                          style: const TextStyle(
                            fontSize: 13,
                            fontWeight: FontWeight.w800,
                            color: Color(0xFF2B332F),
                          ),
                        ),
                        if (phase.note.isNotEmpty)
                          Padding(
                            padding: const EdgeInsets.only(top: 2),
                            child: Text(
                              phase.note,
                              style: const TextStyle(
                                fontSize: 11,
                                height: 1.55,
                                color: Color(0xFF8B8574),
                              ),
                            ),
                          ),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          if (plan.pending.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 10),
              child: Text(
                plan.pending,
                style: const TextStyle(fontSize: 11, height: 1.6, color: Color(0xFFB3ACA0)),
              ),
            ),
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(
              '计划 · 截至 ${plan.updatedAt}',
              style: const TextStyle(fontSize: 11, color: Color(0xFFB3ACA0)),
            ),
          ),
        ],
      ),
    );
  }
}

class _Release extends StatelessWidget {
  final StationTrack track;

  const _Release({required this.track});

  @override
  Widget build(BuildContext context) {
    return _Section(
      name: '发布情况',
      verdict: track.note,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          for (final station in track.stations)
            Padding(
              key: Key('station-${station.no}'),
              padding: const EdgeInsets.symmetric(vertical: 7),
              child: Row(
                children: [
                  Icon(
                    station.done ? Icons.check_circle : Icons.radio_button_unchecked,
                    size: 16,
                    color: station.done ? const Color(0xFFB39A63) : const Color(0xFFD5CEBD),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      station.name,
                      style: TextStyle(
                        fontSize: 13,
                        fontWeight: FontWeight.w700,
                        color: station.done ? const Color(0xFF2B332F) : const Color(0xFF9AA29C),
                      ),
                    ),
                  ),
                  Text(
                    station.done ? '已发' : '未发',
                    style: TextStyle(
                      fontSize: 11,
                      fontWeight: FontWeight.w700,
                      color: station.done ? const Color(0xFF8A6F34) : const Color(0xFFA7AEB3),
                    ),
                  ),
                  const SizedBox(width: 10),
                  station.url == null
                      ? Text(
                          station.at ?? '—',
                          style: const TextStyle(fontSize: 11, color: Color(0xFFB3ACA0)),
                        )
                      : Text(
                          station.url!.replaceFirst(RegExp(r'^https?://'), ''),
                          style: const TextStyle(fontSize: 11, color: Color(0xFF8A6F34)),
                        ),
                ],
              ),
            ),
          Padding(
            padding: const EdgeInsets.only(top: 6),
            child: Text(
              '截至 ${track.updatedAt}',
              style: const TextStyle(fontSize: 11, color: Color(0xFFB3ACA0)),
            ),
          ),
        ],
      ),
    );
  }
}
