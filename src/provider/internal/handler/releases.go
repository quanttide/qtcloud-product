// Package handler 的发布与签核端点。
//
// 端点：
//
//	GET  /releases/current    当前发布状态（对齐 assets/data/release.json）
//	GET  /releases/signoffs   全部签核记录（按时间倒序）
//	POST /releases/signoffs   受理一次批准或打回，写一条签核记录
//
// 产品数据（release.json）由 CLI 加工、CI 同步进桶，provider 只读；
// 签核记录是 provider 唯一会写入的一类对象，落在 signoffs/<id>.json。
package handler

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"
	"sort"

	"github.com/quanttide/quanttide-product/provider/internal/model"
	"github.com/quanttide/quanttide-product/provider/internal/storage"
)

const (
	releaseKey     = "release.json"
	signoffsDir    = "signoffs/"
	maxSignoffBody = 8 << 10 // 签核请求体上限 8 KB
)

// releaseCurrent GET /releases/current：返回当前发布状态。
//
// 只校验「能解析成对象且带 product / components」，不在这里重算阶段——
// 阶段是 CLI 与 CI 加工出来的事实，服务端不复制一套判据。
func (h *Handler) releaseCurrent(w http.ResponseWriter, r *http.Request) {
	data, err := h.store.Get(r.Context(), releaseKey)
	if err != nil {
		h.audit(r, "release-current", "", "失败: "+err.Error())
		writeStoreError(w, err)
		return
	}
	var probe struct {
		Product    json.RawMessage   `json:"product"`
		Components []json.RawMessage `json:"components"`
	}
	if err := json.Unmarshal(data, &probe); err != nil {
		h.audit(r, "release-current", "", "发布状态解析失败: "+err.Error())
		http.Error(w, "发布状态数据损坏", http.StatusInternalServerError)
		return
	}
	if len(probe.Product) == 0 {
		h.audit(r, "release-current", "", "发布状态缺 product")
		http.Error(w, "发布状态数据非法: 缺 product", http.StatusInternalServerError)
		return
	}
	h.audit(r, "release-current", "", "成功")
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(data)
}

// signoffList GET /releases/signoffs：返回全部签核记录，按 at 倒序。
func (h *Handler) signoffList(w http.ResponseWriter, r *http.Request) {
	signoffs, err := h.loadSignoffs(r)
	if err != nil {
		h.audit(r, "signoff-list", "", "失败: "+err.Error())
		http.Error(w, "读取签核记录失败", http.StatusInternalServerError)
		return
	}
	h.audit(r, "signoff-list", "", "成功 条数="+itoa(len(signoffs)))
	writeJSON(w, http.StatusOK, signoffs)
}

// signoffCreate POST /releases/signoffs：受理批准或打回。
//
// 同一版本只留一条裁决：已有记录时返回 409 并带上那条记录，
// 由客户端显示「这一版已经批过/打过」而不是让两票并存。
func (h *Handler) signoffCreate(w http.ResponseWriter, r *http.Request) {
	body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxSignoffBody))
	if err != nil {
		h.audit(r, "signoff-create", "", "请求体超限或读取失败: "+err.Error())
		http.Error(w, "请求体过大或读取失败", http.StatusBadRequest)
		return
	}
	req, err := model.ParseSignoffRequest(body)
	if err != nil {
		h.audit(r, "signoff-create", "", "校验失败: "+err.Error())
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	existing, err := h.loadSignoffs(r)
	if err != nil {
		h.audit(r, "signoff-create", req.Version, "失败: "+err.Error())
		http.Error(w, "读取签核记录失败", http.StatusInternalServerError)
		return
	}
	for _, s := range existing {
		if s.Version == req.Version {
			h.audit(r, "signoff-create", req.Version, "冲突: 已有裁决 "+string(s.Action))
			w.Header().Set("Content-Type", "application/json")
			w.WriteHeader(http.StatusConflict)
			_ = json.NewEncoder(w).Encode(map[string]any{
				"error":    "该版本已有裁决记录",
				"existing": s,
			})
			return
		}
	}

	signoff := req.Signoff(h.now())
	data, err := json.Marshal(signoff)
	if err != nil {
		h.audit(r, "signoff-create", req.Version, "序列化失败: "+err.Error())
		http.Error(w, "签核记录序列化失败", http.StatusInternalServerError)
		return
	}
	if err := h.store.Put(r.Context(), signoffsDir+signoff.ID+".json", data); err != nil {
		h.audit(r, "signoff-create", req.Version, "存储失败: "+err.Error())
		http.Error(w, "写入签核记录失败", http.StatusInternalServerError)
		return
	}
	h.audit(r, "signoff-create", req.Version, "成功 "+string(signoff.Action))
	writeJSON(w, http.StatusCreated, signoff)
}

// loadSignoffs 读全部签核记录并解析校验，按 at 倒序。
func (h *Handler) loadSignoffs(r *http.Request) ([]*model.Signoff, error) {
	metas, err := h.store.List(r.Context(), signoffsDir)
	if err != nil {
		if errors.Is(err, storage.ErrNotFound) {
			return []*model.Signoff{}, nil
		}
		return nil, err
	}
	signoffs := make([]*model.Signoff, 0, len(metas))
	for _, m := range metas {
		data, err := h.store.Get(r.Context(), m.Key)
		if err != nil {
			return nil, err
		}
		s, err := model.ParseSignoff(data)
		if err != nil {
			return nil, err
		}
		signoffs = append(signoffs, s)
	}
	// 时间倒序；同毫秒时按 id 倒序（id 前缀时间戳、含版本与动作）。
	sort.Slice(signoffs, func(i, j int) bool {
		if signoffs[i].At != signoffs[j].At {
			return signoffs[i].At > signoffs[j].At
		}
		return signoffs[i].ID > signoffs[j].ID
	})
	return signoffs, nil
}
