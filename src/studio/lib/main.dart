import 'package:flutter/material.dart';

import 'data/release_loader.dart';
import 'models/release_models.dart';
import 'screens/workbench_screen.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  // 读服务端 /releases/current；不可达时退回 assets/data/release.json 快照
  final overview = await loadReleaseOverview();
  runApp(WorkbenchApp(overview: overview));
}

class WorkbenchApp extends StatelessWidget {
  final ReleaseOverview overview;

  const WorkbenchApp({super.key, required this.overview});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: '量潮产品云 · 工作台',
      theme: ThemeData(
        colorSchemeSeed: const Color(0xFF2C3E50),
        useMaterial3: true,
      ),
      home: WorkbenchScreen(overview: overview),
    );
  }
}
