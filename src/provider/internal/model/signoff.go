// 签核记录：一版发布被批准或打回的事实。
//
// 契约见 `docs/intro/index.md`「服务端存什么」——签核记录要回答
// 哪一份计划、谁批的、什么时候、依据是什么。四件事在这里各对应一个字段：
// version / actor / at / basis。
//
// 记录由服务端写入（`at` 与 `id` 都由服务端生成，不信客户端时间），
// 存放为 `signoffs/<id>.json`，一条记录一版一裁决。
package model

import (
	"encoding/json"
	"fmt"
	"regexp"
	"strings"
	"time"
)

// 签核记录规模上限。
const (
	MaxVersionLength = 64
	MaxActorLength   = 64
	MaxBasisSize     = 4096
)

// Action 裁决动作。
type Action string

// 动作取值：一版发布只有两种裁决。
const (
	ActionApprove Action = "approve" // 批准
	ActionReject  Action = "reject"  // 打回
)

var actionRe = regexp.MustCompile(`^(approve|reject)$`)

// signoffTimeLayout 记录时间格式：RFC3339 + 毫秒（time.Parse(RFC3339) 可解析）。
const signoffTimeLayout = "2006-01-02T15:04:05.000Z"

// versionRe 版本号（如 0.1.0-beta.6）：字母数字开头，允许 . - 与字母数字。
var versionRe = regexp.MustCompile(`^[A-Za-z0-9][A-Za-z0-9._-]*$`)

// Signoff 一版发布的签核记录。
type Signoff struct {
	ID      string `json:"id"`
	Version string `json:"version"`
	Action  Action `json:"action"`
	Actor   string `json:"actor"`
	At      string `json:"at"`
	Basis   string `json:"basis"`
}

// SignoffRequest 工作台提交的动作（服务端只取这四个字段，`at`/`id` 自生成）。
type SignoffRequest struct {
	Version string `json:"version"`
	Action  string `json:"action"`
	Actor   string `json:"actor"`
	Basis   string `json:"basis"`
}

// ParseSignoffRequest 解析并校验提交的动作。
func ParseSignoffRequest(data []byte) (*SignoffRequest, error) {
	var req SignoffRequest
	if err := json.Unmarshal(data, &req); err != nil {
		return nil, fmt.Errorf("请求不是合法 JSON: %w", err)
	}
	req.Version = strings.TrimSpace(req.Version)
	req.Actor = strings.TrimSpace(req.Actor)
	req.Basis = strings.TrimSpace(req.Basis)
	if req.Version == "" {
		return nil, fmt.Errorf("version 不能为空")
	}
	if len(req.Version) > MaxVersionLength || !versionRe.MatchString(req.Version) {
		return nil, fmt.Errorf("version 格式非法: %q", req.Version)
	}
	if !actionRe.MatchString(req.Action) {
		return nil, fmt.Errorf("action 只能是 approve 或 reject，收到 %q", req.Action)
	}
	if req.Actor == "" {
		return nil, fmt.Errorf("actor 不能为空：签核要留是谁批的")
	}
	if len([]rune(req.Actor)) > MaxActorLength {
		return nil, fmt.Errorf("actor 超过 %d 字", MaxActorLength)
	}
	if len(req.Basis) > MaxBasisSize {
		return nil, fmt.Errorf("basis 超过 %d 字节", MaxBasisSize)
	}
	// 打回必须写理由：没有依据的打回等于把责任扔回给下一个人。
	if Action(req.Action) == ActionReject && req.Basis == "" {
		return nil, fmt.Errorf("打回必须写依据（basis）")
	}
	return &req, nil
}

// Signoff 由服务端补全 id 与 at，生成一条记录。
func (r *SignoffRequest) Signoff(now time.Time) *Signoff {
	at := now.UTC()
	return &Signoff{
		// id 用时间戳 + 版本 + 动作，字典序即时间序，同一秒同版本同动作会互相覆盖——
		// 而同一版本本来就只允许一条裁决（见 handler），所以覆盖即等价。
		ID:      at.Format("20060102T150405Z") + "-" + r.Version + "-" + r.Action,
		Version: r.Version,
		Action:  Action(r.Action),
		Actor:   r.Actor,
		// 带毫秒：工作台连点两次批准、打回都能分出先后（秒级会打平）。
		At:    at.Format(signoffTimeLayout),
		Basis: r.Basis,
	}
}

// ParseSignoff 解析并校验已存盘的记录（读到坏数据时拒绝服务而不是原样返回）。
func ParseSignoff(data []byte) (*Signoff, error) {
	var s Signoff
	if err := json.Unmarshal(data, &s); err != nil {
		return nil, fmt.Errorf("签核记录不是合法 JSON: %w", err)
	}
	if s.ID == "" || s.Version == "" || s.At == "" {
		return nil, fmt.Errorf("签核记录缺字段（id/version/at）")
	}
	if !actionRe.MatchString(string(s.Action)) {
		return nil, fmt.Errorf("签核记录 action 非法: %q", s.Action)
	}
	if _, err := time.Parse(time.RFC3339, s.At); err != nil {
		return nil, fmt.Errorf("签核记录 at 不是 RFC3339: %q", s.At)
	}
	return &s, nil
}
