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

func authedRequest(t *testing.T, method, target, body string) *http.Request {
	t.Helper()
	t.Setenv("JWT_SECRET", strings.Repeat("c", 32))
	token, err := auth.GenerateAccessToken(uuid.New(), "test@example.com")
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}
	req := httptest.NewRequest(method, target, bytes.NewBufferString(body))
	req.Header.Set("Authorization", "Bearer "+token)
	return req
}

// bcrypt refuses passwords over 72 bytes; that used to come back as a 500.
func TestChangePasswordRejectsOverlongPasswordAsValidationError(t *testing.T) {
	body := `{"currentPassword":"eski-sifre-123","newPassword":"` + strings.Repeat("p", 73) + `"}`
	req := authedRequest(t, http.MethodPost, "/api/users/me?action=password", body)
	rec := httptest.NewRecorder()

	Handler(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400, got %d with body %s", rec.Code, rec.Body.String())
	}
}

func TestUpdateProfileRejectsOversizedBody(t *testing.T) {
	body := `{"name":"` + strings.Repeat("a", 70<<10) + `"}`
	req := authedRequest(t, http.MethodPatch, "/api/users/me", body)
	rec := httptest.NewRecorder()

	Handler(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400, got %d with body %s", rec.Code, rec.Body.String())
	}
}
