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
	t.Setenv("JWT_SECRET", strings.Repeat("e", 32))
	token, err := auth.GenerateAccessToken(uuid.New(), "test@example.com")
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}

	cases := map[string]string{
		"huge display order": `{"displayOrder":2147483648}`,
		"long name":          `{"symbolName":"` + strings.Repeat("n", 101) + `"}`,
		"long notes":         `{"notes":"` + strings.Repeat("n", 501) + `"}`,
	}
	for name, body := range cases {
		t.Run(name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPatch, "/api/watchlist/item?id="+uuid.NewString(), bytes.NewBufferString(body))
			req.Header.Set("Authorization", "Bearer "+token)
			rec := httptest.NewRecorder()

			Handler(rec, req)

			if rec.Code != http.StatusBadRequest {
				t.Fatalf("expected status 400, got %d with body %s", rec.Code, rec.Body.String())
			}
		})
	}
}
