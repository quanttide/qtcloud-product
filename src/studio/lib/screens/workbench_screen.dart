import 'package:flutter/material.dart';

import '../data/release_loader.dart';
import '../models/product_models.dart';
import '../models/release_models.dart';
import 'gaps_screen.dart';
import 'products_screen.dart';
import 'plan_screen.dart';
import 'release_screen.dart';

/// 工作台的模块：产品档案 + 三屏回答四问。
enum WorkbenchModule {
  /// 产品：这组产品有哪几个、各自发到哪了、各自的需求与原型在说什么
  products,

  /// 发布：发出去没有、发得怎么样
  release,

  /// 未到位：卡在谁那里
  gaps,

  /// 下一步：下一版该不该发
  plan,
}

/// 工作台主界面：顶部产品级版本 + 侧边三屏导航 + 内容区。
///
/// 工作台是人的唯一操作面（审计划、批准、打回、补发、回退），
/// 它不持有事实：读走服务端 `GET /releases/current`（不可达时退回打包快照），
/// 动作走 `POST /releases/signoffs`。
class WorkbenchScreen extends StatefulWidget {
  final ReleaseOverview overview;

  /// 产品档案（真实业务数据）；为空时「产品」屏只给一句说明
  final ProductArchive? archive;

  const WorkbenchScreen({super.key, required this.overview, this.archive});

  @override
  State<WorkbenchScreen> createState() => _WorkbenchScreenState();
}

class _WorkbenchScreenState extends State<WorkbenchScreen> {
  WorkbenchModule _module = WorkbenchModule.release;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            color: const Color(0xFF2C3E50),
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 10),
            child: Row(
              children: [
                const Text(
                  '量潮产品云',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 15,
                    fontWeight: FontWeight.w800,
                  ),
                ),
                const SizedBox(width: 12),
                Container(width: 1, height: 18, color: Colors.white24),
                const SizedBox(width: 12),
                Text(
                  'v${widget.overview.product}',
                  key: const Key('product-version'),
                  style: const TextStyle(
                    color: Colors.white70,
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                  ),
                ),
                const Spacer(),
                const Text(
                  '工作台',
                  style: TextStyle(color: Colors.white54, fontSize: 11),
                ),
              ],
            ),
          ),
          Expanded(
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                _Nav(
                  selected: _module,
                  onSelect: (module) => setState(() => _module = module),
                ),
                Expanded(
                  child: switch (_module) {
                    WorkbenchModule.products => widget.archive == null
                        ? const Center(child: Text('产品档案未载入'))
                        : ProductsScreen(archive: widget.archive!),
                    WorkbenchModule.release =>
                      ReleaseScreen(overview: widget.overview),
                    WorkbenchModule.gaps => GapsScreen(overview: widget.overview),
                    WorkbenchModule.plan => PlanScreen(overview: widget.overview),
                  },
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _Nav extends StatelessWidget {
  final WorkbenchModule selected;
  final ValueChanged<WorkbenchModule> onSelect;

  const _Nav({required this.selected, required this.onSelect});

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 180,
      color: const Color(0xFF2C3E50),
      padding: const EdgeInsets.only(top: 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          _NavItem(
            itemKey: const Key('nav-products'),
            icon: Icons.inventory_2_outlined,
            label: '产品',
            selected: selected == WorkbenchModule.products,
            onTap: () => onSelect(WorkbenchModule.products),
          ),
          _NavItem(
            itemKey: const Key('nav-release'),
            icon: Icons.rocket_launch_outlined,
            label: '发布',
            selected: selected == WorkbenchModule.release,
            onTap: () => onSelect(WorkbenchModule.release),
          ),
          _NavItem(
            itemKey: const Key('nav-gaps'),
            icon: Icons.report_gmailerrorred_outlined,
            label: '未到位',
            selected: selected == WorkbenchModule.gaps,
            onTap: () => onSelect(WorkbenchModule.gaps),
          ),
          _NavItem(
            itemKey: const Key('nav-plan'),
            icon: Icons.fact_check_outlined,
            label: '下一步',
            selected: selected == WorkbenchModule.plan,
            onTap: () => onSelect(WorkbenchModule.plan),
          ),
          const Spacer(),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Text(
              key: const Key('source-note'),
              providerConfigured ? '服务端 · 可签核' : '只读快照 · 未接服务端',
              style: const TextStyle(color: Colors.white38, fontSize: 10),
            ),
          ),
        ],
      ),
    );
  }
}

class _NavItem extends StatelessWidget {
  final Key itemKey;
  final IconData icon;
  final String label;
  final bool selected;
  final VoidCallback onTap;

  const _NavItem({
    required this.itemKey,
    required this.icon,
    required this.label,
    required this.selected,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    final fg = selected ? const Color(0xFF2C3E50) : Colors.white70;
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
      child: Material(
        key: itemKey,
        color: selected ? Colors.white : Colors.transparent,
        borderRadius: BorderRadius.circular(6),
        child: InkWell(
          onTap: onTap,
          borderRadius: BorderRadius.circular(6),
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 9),
            child: Row(
              children: [
                Icon(icon, size: 16, color: fg),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    label,
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: selected ? FontWeight.w700 : FontWeight.w500,
                      color: fg,
                    ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
