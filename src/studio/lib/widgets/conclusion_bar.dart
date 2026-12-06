import 'package:flutter/material.dart';

/// 一屏一结论：顶部只放一句结论 + 一句依据，其余内容都在结论之下。
///
/// 依据文案是硬要求——结论若是算出来的，得让人看见算的是哪两个数。
class ConclusionBar extends StatelessWidget {
  final String conclusion;
  final String detail;
  final bool alert;

  const ConclusionBar({
    super.key,
    required this.conclusion,
    required this.detail,
    this.alert = false,
  });

  @override
  Widget build(BuildContext context) {
    final accent = alert ? const Color(0xFFB26A00) : const Color(0xFF2C3E50);
    final tint = alert ? const Color(0xFFFFF6E5) : const Color(0xFFEEF2F5);
    return Container(
      key: const Key('conclusion'),
      width: double.infinity,
      color: tint,
      padding: const EdgeInsets.fromLTRB(24, 16, 24, 16),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(alert ? Icons.warning_amber_outlined : Icons.check_circle_outline,
              size: 22, color: accent),
          const SizedBox(width: 12),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  conclusion,
                  style: TextStyle(
                    fontSize: 18,
                    fontWeight: FontWeight.w800,
                    color: accent,
                  ),
                ),
                const SizedBox(height: 4),
                Text(
                  detail,
                  style: const TextStyle(fontSize: 13, color: Color(0xFF5A6B7A)),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// 屏内分区标题。
class SectionTitle extends StatelessWidget {
  final String text;
  final String? trailing;

  const SectionTitle({super.key, required this.text, this.trailing});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        children: [
          Text(
            text,
            style: const TextStyle(
              fontSize: 13,
              fontWeight: FontWeight.w700,
              color: Color(0xFF37474F),
            ),
          ),
          if (trailing != null) ...[
            const SizedBox(width: 8),
            Text(
              trailing!,
              style: TextStyle(fontSize: 12, color: Colors.grey[600]),
            ),
          ],
        ],
      ),
    );
  }
}
