package handler

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/google/uuid"
	"keskealsaydim/pkg/auth"
)

func TestItemHandlerRejectsOutOfBoundsInput(t *testing.T) {
	t.Setenv("JWT_SECRET", strings.Repeat("d", 32))
	token, err := auth.GenerateAccessToken(uuid.New(), "test@example.com")
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}
	id := uuid.NewString()

	cases := map[string]struct{ target, body string }{
		"huge quantity":   {"/api/portfolio/item?id=" + id, `{"quantity":1e12}`},
		"huge buy price":  {"/api/portfolio/item?id=" + id, `{"buyPrice":1e15}`},
		"long notes":      {"/api/portfolio/item?id=" + id, `{"notes":"` + strings.Repeat("n", 501) + `"}`},
		"long name":       {"/api/portfolio/item?id=" + id, `{"symbolName":"` + strings.Repeat("n", 101) + `"}`},
		"huge sell price": {"/api/portfolio/item?action=sell&id=" + id, `{"sellPrice":1e15}`},
		"null sell body":  {"/api/portfolio/item?action=sell&id=" + id, `null`},
	}
	for name, tc := range cases {
		t.Run(name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPatch, tc.target, bytes.NewBufferString(tc.body))
			req.Header.Set("Authorization", "Bearer "+token)
			rec := httptest.NewRecorder()

			Handler(rec, req)

			if rec.Code != http.StatusBadRequest {
				t.Fatalf("expected status 400, got %d with body %s", rec.Code, rec.Body.String())
			}
		})
	}
}
