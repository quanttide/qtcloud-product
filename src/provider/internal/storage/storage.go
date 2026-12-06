// Package storage 定义产品数据对象存储接口与实现。
//
// 设计（docs/index.md「存储设计」）：
//   - 对象布局与 CLI 加工的种子数据完全同构：manifest.json 与 products/<id>.json
//   - 产品数据由 CLI 加工写入（见仓库根 AGENTS.md），provider 只读
//   - 签核记录由工作台提交、provider 受理后写入（signoffs/<id>.json）
//   - 生产走 OSS 桶（版本控制 + SSE-OSS 静态加密）；开发/测试走本地目录
package storage

import (
	"context"
	"errors"
	"time"
)

// ErrNotFound 对象不存在。
var ErrNotFound = errors.New("对象不存在")

// ObjectMeta 对象摘要。
type ObjectMeta struct {
	Key       string // manifest.json / products/<id>.json
	Size      int64
	UpdatedAt time.Time
}

// Store 对象存储接口。
//
// 产品数据（manifest.json / products/*.json / release.json）由 CLI 与 CI 写入、
// provider 只读；签核记录（signoffs/*.json）是 provider 受理动作后写入的唯一一类对象。
type Store interface {
	// Get 读取对象（键为存储路径，如 products/qtcloud-devops.json）。
	Get(ctx context.Context, key string) ([]byte, error)
	// List 列出前缀下全部对象摘要（manifest 全量列举用）。
	List(ctx context.Context, prefix string) ([]ObjectMeta, error)
	// Put 写入对象（仅签核记录使用；同名覆盖）。
	Put(ctx context.Context, key string, data []byte) error
}
