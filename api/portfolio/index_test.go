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

func TestHandlerRejectsUnauthorizedPortfolioRequest(t *testing.T) {
	req := httptest.NewRequest(http.MethodPost, "/api/portfolio", bytes.NewBufferString(`{"symbol":"THYAO"}`))
	rec := httptest.NewRecorder()

	Handler(rec, req)

	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("expected status 401, got %d", rec.Code)
	}
}

func TestHandlerRejectsNonPositivePortfolioValues(t *testing.T) {
	t.Setenv("JWT_SECRET", strings.Repeat("b", 32))

	token, err := auth.GenerateAccessToken(uuid.New(), "test@example.com")
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}

	req := httptest.NewRequest(http.MethodPost, "/api/portfolio", bytes.NewBufferString(`{
		"symbol":"thyao.is",
		"quantity":0,
		"buyPrice":10
	}`))
	req.Header.Set("Authorization", "Bearer "+token)
	rec := httptest.NewRecorder()

	Handler(rec, req)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400, got %d with body %s", rec.Code, rec.Body.String())
	}
}

func TestHandlerRejectsOutOfBoundsPortfolioInput(t *testing.T) {
	t.Setenv("JWT_SECRET", strings.Repeat("b", 32))

	token, err := auth.GenerateAccessToken(uuid.New(), "test@example.com")
	if err != nil {
		t.Fatalf("failed to generate token: %v", err)
	}

	// Each case must be refused before any quote lookup or database call;
	// the test has neither, so reaching them would not return 400.
	cases := map[string]string{
		"null body":       `null`,
		"invalid symbol":  `{"symbol":"AAPL/../x","quantity":1,"buyPrice":10}`,
		"huge quantity":   `{"symbol":"THYAO","quantity":1e12,"buyPrice":10}`,
		"huge price":      `{"symbol":"THYAO","quantity":1,"buyPrice":1e15}`,
		"huge commission": `{"symbol":"THYAO","quantity":1,"buyPrice":10,"buyCommission":1e15}`,
		"long notes":      `{"symbol":"THYAO","quantity":1,"buyPrice":10,"notes":"` + strings.Repeat("n", 501) + `"}`,
		"long name":       `{"symbol":"THYAO","quantity":1,"buyPrice":10,"symbolName":"` + strings.Repeat("n", 101) + `"}`,
		"oversized body":  `{"symbol":"THYAO","quantity":1,"buyPrice":10,"notes":"` + strings.Repeat("n", 70<<10) + `"}`,
	}
	for name, body := range cases {
		t.Run(name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPost, "/api/portfolio", bytes.NewBufferString(body))
			req.Header.Set("Authorization", "Bearer "+token)
			rec := httptest.NewRecorder()

			Handler(rec, req)

			if rec.Code != http.StatusBadRequest {
				t.Fatalf("expected status 400, got %d with body %s", rec.Code, rec.Body.String())
			}
		})
	}
}
