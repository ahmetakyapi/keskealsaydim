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

func TestUpdateScenarioRejectsLongNotesBeforeDatabase(t *testing.T) {
	body := `{"notes":"` + strings.Repeat("n", maxNotesLength+1) + `"}`
	req := httptest.NewRequest(http.MethodPatch, "/api/compare/scenarios/x", bytes.NewBufferString(body))
	rec := httptest.NewRecorder()

	updateScenario(rec, req, &auth.Claims{UserID: uuid.New()}, uuid.New())

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400, got %d with body %s", rec.Code, rec.Body.String())
	}
}

func TestHandlerRequiresAuthForScenarios(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/api/compare/history", nil)
	rec := httptest.NewRecorder()

	Handler(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status 401, got %d", rec.Code)
	}
}
