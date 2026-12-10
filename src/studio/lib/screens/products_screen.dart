import 'package:flutter/material.dart';

import '../models/product_models.dart';
import '../widgets/conclusion_bar.dart';
import 'product_detail_screen.dart';

/// 产品：工作台上的一屏清单，列出这组产品各自发到哪了。
///
/// 原先这一屏在 lite（餐厅端）上，摆的是版本、阶段、排期这些厨房事实；
/// 归位到工作台后 lite 只讲架构。点一行进产品详情，六段事实一页读完。
class ProductsScreen extends StatelessWidget {
  final ProductArchive archive;

  const ProductsScreen({super.key, required this.archive});

  @override
  Widget build(BuildContext context) {
    final withTrack = archive.products.where((p) => archive.releases.containsKey(p.id)).length;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        ConclusionBar(
          conclusion: '${archive.products.length} 个产品 · $withTrack 个已排发布',
          detail: '产品档案的真实数据：清单、结构、需求、原型、计划、发布轨道',
        ),
        Expanded(
          child: ListView(
            padding: const EdgeInsets.fromLTRB(24, 8, 24, 24),
            children: [
              for (final product in archive.products) _ProductRow(archive: archive, product: product),
            ],
          ),
        ),
      ],
    );
  }
}

class _ProductRow extends StatelessWidget {
  final ProductArchive archive;
  final ProductEntry product;

  const _ProductRow({required this.archive, required this.product});

  @override
  Widget build(BuildContext context) {
    final track = archive.releases[product.id];
    return InkWell(
      key: Key('product-${product.id}'),
      onTap: () => Navigator.of(context).push(
        MaterialPageRoute<void>(
          builder: (_) => ProductDetailScreen(archive: archive, product: product),
        ),
      ),
      child: Container(
        margin: const EdgeInsets.only(top: 12),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
        decoration: BoxDecoration(
          color: Colors.white,
          border: Border.all(color: const Color(0xFFE6EBEF)),
          borderRadius: BorderRadius.circular(10),
        ),
        child: Row(
          children: [
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    product.name,
                    style: const TextStyle(
                      fontSize: 16,
                      fontWeight: FontWeight.w800,
                      color: Color(0xFF2B332F),
                    ),
                  ),
                  const SizedBox(height: 4),
                  Text(
                    track?.verdict ?? '还没排发布',
                    style: const TextStyle(fontSize: 12, color: Color(0xFF7A847D)),
                  ),
                ],
              ),
            ),
            const Icon(Icons.chevron_right, color: Color(0xFFB3ACA0)),
          ],
        ),
      ),
    );
  }
}
