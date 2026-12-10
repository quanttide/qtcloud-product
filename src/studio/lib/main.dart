import 'package:flutter/material.dart';

import 'data/product_loader.dart';
import 'data/release_loader.dart';
import 'models/product_models.dart';
import 'models/release_models.dart';
import 'screens/workbench_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // 读服务端 /releases/current；不可达时退回 assets/data/release.json 快照
  final overview = await loadReleaseOverview();
  // 产品档案是打包的真实业务数据（清单、结构、需求、原型、计划、发布轨道）
  final archive = await loadProductArchive();
  runApp(WorkbenchApp(overview: overview, archive: archive));
}

class WorkbenchApp extends StatelessWidget {
  final ReleaseOverview overview;

  /// 产品档案；没载入时「产品」屏给一句说明，其余三屏照常
  final ProductArchive? archive;

  const WorkbenchApp({super.key, required this.overview, this.archive});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '量潮产品云 · 工作台',
      theme: ThemeData(
        colorSchemeSeed: const Color(0xFF2C3E50),
        useMaterial3: true,
      ),
      home: WorkbenchScreen(overview: overview, archive: archive),
    );
  }
}
