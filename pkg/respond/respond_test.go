package respond

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestDecodeJSONRejectsOversizedBody(t *testing.T) {
	body := `{"notes":"` + strings.Repeat("a", MaxBodyBytes) + `"}`
	req := httptest.NewRequest(http.MethodPost, "/api/x", strings.NewReader(body))
	rec := httptest.NewRecorder()

	var dst struct {
		Notes string `json:"notes"`
	}
	if err := DecodeJSON(rec, req, &dst); err == nil {
		t.Fatal("expected an error for a body over MaxBodyBytes")
	}
}

func TestDecodeJSONAcceptsNormalBody(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/api/x", strings.NewReader(`{"notes":"merhaba"}`))
	rec := httptest.NewRecorder()

	var dst struct {
		Notes string `json:"notes"`
	}
	if err := DecodeJSON(rec, req, &dst); err != nil {
		t.Fatalf("unexpected error: %v", err)
	}
	if dst.Notes != "merhaba" {
		t.Fatalf("expected notes to decode, got %q", dst.Notes)
	}
}

func TestTooLongCountsCharactersNotBytes(t *testing.T) {
	// "ş" is two bytes; five of them are still five characters.
	if TooLong("şşşşş", 5) {
		t.Fatal("five Turkish letters should fit a five-character limit")
	}
	if !TooLong("şşşşşş", 5) {
		t.Fatal("six characters should exceed a five-character limit")
	}
	if TooLong("  abc  ", 3) {
		t.Fatal("surrounding whitespace should not count")
	}
}
