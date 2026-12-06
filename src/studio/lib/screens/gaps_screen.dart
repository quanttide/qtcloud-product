import 'package:flutter/material.dart';

import '../models/release_models.dart';
import '../widgets/conclusion_bar.dart';

/// 未到位屏：卡在谁那里。
///
/// 两段事实：未发的站（谁还没上）、未上线的组件（谁还没到位）。
/// 这里只列事实与阶段依据，不排优先级——排名次是人的判断。
class GapsScreen extends StatelessWidget {
  final ReleaseOverview overview;

  const GapsScreen({super.key, required this.overview});

  @override
  Widget build(BuildContext context) {
    final pendingStations = overview.pendingStations;
    final offline = overview.offlineComponents;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        ConclusionBar(
          conclusion:
              '${pendingStations.length} 站未发 · ${offline.length} 个组件未上线',
          detail: offline.isEmpty
              ? '组件都上线了，只差发布站'
              : '未上线：${[for (final c in offline) c.name].join('、')}',
          alert: pendingStations.isNotEmpty || offline.isNotEmpty,
        ),
        Expanded(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(24, 20, 24, 24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                SectionTitle(
                  text: '未发的站',
                  trailing: '共 ${pendingStations.length} 个',
                ),
                if (pendingStations.isEmpty)
                  const _Nothing(text: '四站都发了')
                else
                  for (final station in pendingStations)
                    _GapRow(
                      key: Key('gap-station-${station.no}'),
                      title: '${station.no} · ${station.name}',
                      detail: '这一版还没有上这一站',
                    ),
                const SizedBox(height: 20),
                SectionTitle(
                  text: '未上线的组件',
                  trailing: '共 ${offline.length} 个',
                ),
                if (offline.isEmpty)
                  const _Nothing(text: '五个面都上线了')
                else
                  for (final component in offline)
                    _GapRow(
                      key: Key('gap-component-${component.scope}'),
                      title: '${component.name} ${component.version}',
                      detail: component.note.isEmpty
                          ? '${component.stageWord} · 未上线'
                          : component.note,
                      badge: component.stageWord,
                    ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _GapRow extends StatelessWidget {
  final String title;
  final String detail;
  final String? badge;

  const _GapRow({super.key, required this.title, required this.detail, this.badge});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(8),
          border: Border.all(color: const Color(0xFFE4E4E4)),
        ),
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    title,
                    style: const TextStyle(
                        fontSize: 14, fontWeight: FontWeight.w600),
                  ),
                  const SizedBox(height: 3),
                  Text(
                    detail,
                    style: TextStyle(fontSize: 12, color: Colors.grey[600]),
                  ),
                ],
              ),
            ),
            if (badge != null) ...[
              const SizedBox(width: 10),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                decoration: BoxDecoration(
                  color: const Color(0xFFFDF0E3),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(
                  badge!,
                  style: const TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w600,
                    color: Color(0xFFB26A00),
                  ),
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }
}

class _Nothing extends StatelessWidget {
  final String text;

  const _Nothing({required this.text});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Text(text, style: TextStyle(fontSize: 13, color: Colors.grey[600])),
    );
  }
}
