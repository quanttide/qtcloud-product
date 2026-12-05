# 实现与设计

给维护 `src/cli` 的人。这里答「为什么这样实现」，操作步骤在 [user-guide](../user-guide/index.md)，签名在 [api-references](../api-references/global.md)。

- [架构](architecture.md)：领域模型、模块划分、status / audit / action 三分法、数据流
- [规格对比](specification-gap.md)：事件风暴规格与当前实现的差距、双轨设计的演进方向
- [代码约定](conventions.md)：模块组织、解析归属、网络 git 操作、提交与发布

`release` 域的设计取舍在 [release.md](release.md)：为什么 plan / apply 二分、为什么不抄 state 文件、命令集怎么从十三条收敛到四条，以及**为什么从「Release 已存在」开始**（失败模式、权限、契约、复用四层理由）。
