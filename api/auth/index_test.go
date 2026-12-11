package handler

import (
	"bytes"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"golang.org/x/crypto/bcrypt"
)

func postAuth(action, body string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(http.MethodPost, "/api/auth?action="+action, bytes.NewBufferString(body))
	rec := httptest.NewRecorder()
	Handler(rec, req)
	return rec
}

func TestAuthRejectsOversizedBodies(t *testing.T) {
	huge := `{"email":"a@b.co","password":"` + strings.Repeat("p", 70<<10) + `"}`
	for _, action := range []string{"login", "register"} {
		if rec := postAuth(action, huge); rec.Code != http.StatusBadRequest {
			t.Fatalf("%s: expected status 400, got %d with body %s", action, rec.Code, rec.Body.String())
		}
	}
}

func TestRegisterRejectsNullBody(t *testing.T) {
	if rec := postAuth("register", `null`); rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400, got %d with body %s", rec.Code, rec.Body.String())
	}
}

// The dummy hash must be a real cost-12 bcrypt hash, or unknown e-mails would
// answer faster than real ones again.
func TestDummyPasswordHashCostsLikeARealOne(t *testing.T) {
	cost, err := bcrypt.Cost([]byte(dummyPasswordHash))
	if err != nil {
		t.Fatalf("dummy hash is not a bcrypt hash: %v", err)
	}
	if cost != bcryptCost {
		t.Fatalf("expected cost %d, got %d", bcryptCost, cost)
	}
}
