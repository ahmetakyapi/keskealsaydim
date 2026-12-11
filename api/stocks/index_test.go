package handler

import (
	"net/http"
	"net/http/httptest"
	"net/url"
	"testing"
)

// An impossible ticker is answered locally instead of being forwarded to
// Yahoo; the test has no network, so a forwarded request would not 404 fast.
func TestHandlerRejectsImpossibleSymbolsWithoutUpstreamCall(t *testing.T) {
	for _, action := range []string{"price", "history"} {
		for _, symbol := range []string{"..", "AAPL/../v7", "AAPL?x=1", "AAAAAAAAAAAAAAAAAAAAAAAAAA"} {
			target := "/api/stocks?action=" + action + "&symbol=" + url.QueryEscape(symbol)
			req := httptest.NewRequest(http.MethodGet, target, nil)
			rec := httptest.NewRecorder()

			Handler(rec, req)

			if rec.Code != http.StatusNotFound {
				t.Fatalf("%s %q: expected 404, got %d", action, symbol, rec.Code)
			}
		}
	}
}
