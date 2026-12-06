package handler

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"strings"
	"testing"
	"time"

	"github.com/quanttide/quanttide-product/provider/internal/storage"
)

// setupReleaseServer 构造带 release.json 的临时存储与处理器。
func setupReleaseServer(t *testing.T) (*httptest.Server, string) {
	t.Helper()
	dir := t.TempDir()
	release := `{
  "generatedAt": "2026-12-06T04:47:50.757Z",
  "product": "0.1.0-beta.6",
  "stations": [{"no": "0", "name": "GitHub Release", "state": "done", "at": "12-05"}],
  "components": [{"name": "官网", "scope": "site", "ver": "0.1.0-beta.6", "stage": 4, "note": "4 上线"}]
}`
	if err := os.WriteFile(filepath.Join(dir, "release.json"), []byte(release), 0o644); err != nil {
		t.Fatal(err)
	}
	store, err := storage.NewLocalStore(dir)
	if err != nil {
		t.Fatal(err)
	}
	h := New(store, []string{"https://studio.product.cloud.quanttide.com"})
	srv := httptest.NewServer(h.Routes())
	t.Cleanup(srv.Close)
	return srv, dir
}

func postSignoff(t *testing.T, srv *httptest.Server, body string) (*http.Response, map[string]any) {
	t.Helper()
	resp, err := http.Post(srv.URL+"/releases/signoffs", "application/json", strings.NewReader(body))
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	var out map[string]any
	_ = json.NewDecoder(resp.Body).Decode(&out)
	return resp, out
}

func TestReleaseCurrentOK(t *testing.T) {
	srv, _ := setupReleaseServer(t)
	resp, err := http.Get(srv.URL + "/releases/current")
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("状态码 = %d，期望 200", resp.StatusCode)
	}
	var got map[string]any
	if err := json.NewDecoder(resp.Body).Decode(&got); err != nil {
		t.Fatal(err)
	}
	if got["product"] != "0.1.0-beta.6" {
		t.Fatalf("product = %v，期望 0.1.0-beta.6", got["product"])
	}
}

func TestReleaseCurrentMissing(t *testing.T) {
	dir := t.TempDir()
	store, err := storage.NewLocalStore(dir)
	if err != nil {
		t.Fatal(err)
	}
	srv := httptest.NewServer(New(store, nil).Routes())
	defer srv.Close()
	resp, err := http.Get(srv.URL + "/releases/current")
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusNotFound {
		t.Fatalf("状态码 = %d，期望 404", resp.StatusCode)
	}
}

func TestSignoffApproveWritesRecord(t *testing.T) {
	srv, dir := setupReleaseServer(t)
	resp, out := postSignoff(t, srv, `{"version":"0.1.0-beta.6","action":"approve","actor":"郭","basis":"三站 200"}`)
	if resp.StatusCode != http.StatusCreated {
		t.Fatalf("状态码 = %d，期望 201（响应 %v）", resp.StatusCode, out)
	}
	if out["action"] != "approve" || out["actor"] != "郭" {
		t.Fatalf("记录内容不对: %v", out)
	}
	at, ok := out["at"].(string)
	if !ok {
		t.Fatalf("at 缺失: %v", out)
	}
	if _, err := time.Parse(time.RFC3339, at); err != nil {
		t.Fatalf("at 不是 RFC3339: %v", at)
	}
	entries, err := os.ReadDir(filepath.Join(dir, "signoffs"))
	if err != nil || len(entries) != 1 {
		t.Fatalf("signoffs 目录应有 1 个文件，实际 %v（%v）", entries, err)
	}
	if !strings.HasSuffix(entries[0].Name(), "-0.1.0-beta.6-approve.json") {
		t.Fatalf("文件名 = %s，期望以 -0.1.0-beta.6-approve.json 结尾", entries[0].Name())
	}
}

func TestSignoffRejectRequiresBasis(t *testing.T) {
	srv, _ := setupReleaseServer(t)
	resp, _ := postSignoff(t, srv, `{"version":"0.1.0-beta.6","action":"reject","actor":"郭"}`)
	if resp.StatusCode != http.StatusBadRequest {
		t.Fatalf("状态码 = %d，期望 400", resp.StatusCode)
	}
}

func TestSignoffRejectsBadAction(t *testing.T) {
	srv, _ := setupReleaseServer(t)
	resp, _ := postSignoff(t, srv, `{"version":"0.1.0-beta.6","action":"maybe","actor":"郭","basis":"x"}`)
	if resp.StatusCode != http.StatusBadRequest {
		t.Fatalf("状态码 = %d，期望 400", resp.StatusCode)
	}
}

func TestSignoffRequiresActor(t *testing.T) {
	srv, _ := setupReleaseServer(t)
	resp, _ := postSignoff(t, srv, `{"version":"0.1.0-beta.6","action":"approve","actor":"  "}`)
	if resp.StatusCode != http.StatusBadRequest {
		t.Fatalf("状态码 = %d，期望 400", resp.StatusCode)
	}
}

func TestSignoffConflictOnSameVersion(t *testing.T) {
	srv, _ := setupReleaseServer(t)
	if resp, out := postSignoff(t, srv, `{"version":"0.1.0-beta.6","action":"approve","actor":"郭","basis":"ok"}`); resp.StatusCode != http.StatusCreated {
		t.Fatalf("首次提交应 201，实际 %d（%v）", resp.StatusCode, out)
	}
	resp, out := postSignoff(t, srv, `{"version":"0.1.0-beta.6","action":"reject","actor":"郭","basis":"反悔"}`)
	if resp.StatusCode != http.StatusConflict {
		t.Fatalf("再次提交应 409，实际 %d（%v）", resp.StatusCode, out)
	}
	existing, ok := out["existing"].(map[string]any)
	if !ok || existing["action"] != "approve" {
		t.Fatalf("409 应带回已有记录，实际 %v", out)
	}
}

func TestSignoffListDescByTime(t *testing.T) {
	srv, _ := setupReleaseServer(t)
	if resp, out := postSignoff(t, srv, `{"version":"0.1.0-beta.5","action":"approve","actor":"郭","basis":"旧版"}`); resp.StatusCode != http.StatusCreated {
		t.Fatalf("准备数据失败: %d %v", resp.StatusCode, out)
	}
	if resp, out := postSignoff(t, srv, `{"version":"0.1.0-beta.6","action":"reject","actor":"郭","basis":"新版的依据不对"}`); resp.StatusCode != http.StatusCreated {
		t.Fatalf("准备数据失败: %d %v", resp.StatusCode, out)
	}
	resp, err := http.Get(srv.URL + "/releases/signoffs")
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	var list []map[string]any
	if err := json.NewDecoder(resp.Body).Decode(&list); err != nil {
		t.Fatal(err)
	}
	if len(list) != 2 {
		t.Fatalf("记录数 = %d，期望 2", len(list))
	}
	if list[0]["version"] != "0.1.0-beta.6" {
		t.Fatalf("首条应是最新的 beta.6，实际 %v", list[0]["version"])
	}
}

func TestSignoffListEmpty(t *testing.T) {
	srv, _ := setupReleaseServer(t)
	resp, err := http.Get(srv.URL + "/releases/signoffs")
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("状态码 = %d，期望 200（空列表不是错误）", resp.StatusCode)
	}
	var list []map[string]any
	if err := json.NewDecoder(resp.Body).Decode(&list); err != nil {
		t.Fatal(err)
	}
	if len(list) != 0 {
		t.Fatalf("应为空列表，实际 %v", list)
	}
}

func TestPreflightAllowsPost(t *testing.T) {
	srv, _ := setupReleaseServer(t)
	req, _ := http.NewRequest(http.MethodOptions, srv.URL+"/releases/signoffs", nil)
	req.Header.Set("Origin", "https://studio.product.cloud.quanttide.com")
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatal(err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusNoContent {
		t.Fatalf("预检状态码 = %d，期望 204", resp.StatusCode)
	}
	if got := resp.Header.Get("Access-Control-Allow-Methods"); !strings.Contains(got, "POST") {
		t.Fatalf("预检未放行 POST: %q", got)
	}
	if got := resp.Header.Get("Access-Control-Allow-Origin"); got != "https://studio.product.cloud.quanttide.com" {
		t.Fatalf("Allow-Origin = %q", got)
	}
}
