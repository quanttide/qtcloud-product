import 'package:flutter/material.dart';

import '../models/release_models.dart';
import '../widgets/conclusion_bar.dart';

/// 下一步屏：下一版该不该发。
///
/// 判断要用的是**计划**——渠道从哪到哪、门禁逐项结论、要人点头的项，
/// 由 `qtcloud-product release plan -out` 算出来；批准与打回要服务端受理并写签核记录。
/// 两条链路都还没接通，这一屏先把要做的动作与判据摆清楚，按钮占位不可点。
class PlanScreen extends StatelessWidget {
  final ReleaseOverview overview;

  const PlanScreen({super.key, required this.overview});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        const ConclusionBar(
          conclusion: '计划与动作等接口接通',
          detail: '门禁结论与渠道变更由 release plan 算出，批准与打回要服务端受理',
          alert: true,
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
                      '审的是这份文件，不是一条命令。',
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
                      onPressed: null,
                      child: const Text('批准执行'),
                    ),
                    const SizedBox(width: 10),
                    OutlinedButton(
                      key: const Key('action-reject'),
                      onPressed: null,
                      child: const Text('打回'),
                    ),
                  ],
                ),
                const SizedBox(height: 10),
                Text(
                  '接口未接通：动作要写进服务端的签核记录（哪份计划、谁批的、什么时候、依据是什么），'
                  '只落在界面上的批准不算数。',
                  style: TextStyle(fontSize: 12, color: Colors.grey[600]),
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
