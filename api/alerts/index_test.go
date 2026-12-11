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

// createAlert validates before it touches the pool, so a nil pool proves each
// case is refused without a database round trip.
func TestCreateAlertRejectsOutOfBoundsInput(t *testing.T) {
	claims := &auth.Claims{UserID: uuid.New()}

	cases := map[string]string{
		"null body":      `null`,
		"invalid symbol": `{"symbol":"../x","direction":"ABOVE","targetPrice":10}`,
		"huge target":    `{"symbol":"THYAO","direction":"ABOVE","targetPrice":1e15}`,
		"long message":   `{"symbol":"THYAO","direction":"ABOVE","targetPrice":10,"message":"` + strings.Repeat("m", 501) + `"}`,
		"long name":      `{"symbol":"THYAO","direction":"ABOVE","targetPrice":10,"symbolName":"` + strings.Repeat("m", 101) + `"}`,
		"oversized body": `{"symbol":"THYAO","direction":"ABOVE","targetPrice":10,"message":"` + strings.Repeat("m", 70<<10) + `"}`,
	}
	for name, body := range cases {
		t.Run(name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodPost, "/api/alerts", bytes.NewBufferString(body))
			rec := httptest.NewRecorder()

			createAlert(rec, req, nil, claims)

			if rec.Code != http.StatusBadRequest {
				t.Fatalf("expected status 400, got %d with body %s", rec.Code, rec.Body.String())
			}
		})
	}
}

func TestUpdateAlertRejectsHugeTarget(t *testing.T) {
	req := httptest.NewRequest(http.MethodPatch, "/api/alerts/x", bytes.NewBufferString(`{"targetPrice":1e15}`))
	rec := httptest.NewRecorder()

	updateAlert(rec, req, nil, &auth.Claims{UserID: uuid.New()}, uuid.New())

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("expected status 400, got %d with body %s", rec.Code, rec.Body.String())
	}
}

func TestPageParamsCapsPageSoOffsetCannotOverflow(t *testing.T) {
	page, size := pageParams("9223372036854775807", "50")
	if page != maxPage {
		t.Fatalf("expected page capped at %d, got %d", maxPage, page)
	}
	if page*size < 0 {
		t.Fatalf("offset overflowed: %d", page*size)
	}
}
