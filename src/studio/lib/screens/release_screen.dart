import 'package:flutter/material.dart';

import '../models/release_models.dart';
import '../widgets/conclusion_bar.dart';

/// 发布屏：这一版发到哪了。
///
/// 回答两问：**发出去没有**（几个站已发）、**发得怎么样**（哪几站还没发、日期）。
/// 结论行给数字，下面四行给逐站事实，备注说清「已发」不等于「商店能下载」。
class ReleaseScreen extends StatelessWidget {
  final ReleaseOverview overview;

  const ReleaseScreen({super.key, required this.overview});

  @override
  Widget build(BuildContext context) {
    final total = overview.stations.length;
    final pending = overview.pendingStations;
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        ConclusionBar(
          conclusion: '${overview.doneCount}/$total 站已发',
          detail: pending.isEmpty
              ? '四站都发了'
              : '未发：${overview.pendingStationNames}',
          alert: pending.isNotEmpty,
        ),
        Expanded(
          child: SingleChildScrollView(
            padding: const EdgeInsets.fromLTRB(24, 20, 24, 24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                SectionTitle(text: '发布顺序', trailing: '更新于 ${overview.stationsUpdatedAt}'),
                for (final station in overview.stations)
                  _StationRow(key: Key('station-${station.no}'), station: station),
                if (overview.stationsNote.isNotEmpty) ...[
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.all(14),
                    decoration: BoxDecoration(
                      color: const Color(0xFFF7F7F7),
                      borderRadius: BorderRadius.circular(8),
                      border: Border.all(color: const Color(0xFFE6E6E6)),
                    ),
                    child: Text(
                      overview.stationsNote,
                      style: const TextStyle(fontSize: 13, color: Color(0xFF546E7A)),
                    ),
                  ),
                ],
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _StationRow extends StatelessWidget {
  final Station station;

  const _StationRow({super.key, required this.station});

  @override
  Widget build(BuildContext context) {
    final done = station.done;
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
          children: [
            Container(
              width: 26,
              height: 26,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: done ? const Color(0xFF2C3E50) : const Color(0xFFECEFF1),
                shape: BoxShape.circle,
              ),
              child: Text(
                station.no,
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w700,
                  color: done ? Colors.white : const Color(0xFF78909C),
                ),
              ),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Text(
                station.name,
                style: const TextStyle(fontSize: 14, fontWeight: FontWeight.w600),
              ),
            ),
            Text(
              done ? (station.at ?? '') : '—',
              style: TextStyle(fontSize: 12, color: Colors.grey[600]),
            ),
            const SizedBox(width: 10),
            Container(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
              decoration: BoxDecoration(
                color: done ? const Color(0xFFE8F1EC) : const Color(0xFFFDF0E3),
                borderRadius: BorderRadius.circular(10),
              ),
              child: Text(
                done ? '已发' : '未发',
                style: TextStyle(
                  fontSize: 11,
                  fontWeight: FontWeight.w600,
                  color: done ? const Color(0xFF2E7D5B) : const Color(0xFFB26A00),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
