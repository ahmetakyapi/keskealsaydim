package respond

import (
	"context"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"strings"
	"time"
	"unicode/utf8"
)

const DefaultTimeout = 15 * time.Second

// MaxBodyBytes caps every JSON request body. The largest legitimate payload
// (a compare request with a title and notes) is well under 8 KB; without a cap
// a single request could make the function buffer megabytes and store them.
const MaxBodyBytes = 64 << 10

// DecodeJSON reads at most MaxBodyBytes from the request body into dst.
// Callers answer any error with their own 400 message.
func DecodeJSON(w http.ResponseWriter, r *http.Request, dst any) error {
	r.Body = http.MaxBytesReader(w, r.Body, MaxBodyBytes)
	return json.NewDecoder(r.Body).Decode(dst)
}

// TooLong reports whether s, trimmed, has more than max characters (runes, so
// Turkish letters count once).
func TooLong(s string, max int) bool {
	return utf8.RuneCountInString(strings.TrimSpace(s)) > max
}

// Ctx returns a context.Background with DefaultTimeout.
func Ctx() (context.Context, context.CancelFunc) {
	return context.WithTimeout(context.Background(), DefaultTimeout)
}

// LogError logs an error with a prefix for structured debugging.
func LogError(handler string, msg string, err error) {
	if err != nil {
		log.Printf("[ERROR] %s: %s — %v", handler, msg, err)
	}
}

// CORS sets permissive CORS headers and handles preflight OPTIONS requests.
// Returns true if the request was a preflight (caller should return immediately).
func CORS(w http.ResponseWriter, r *http.Request) bool {
	// Responses vary by Origin, so any shared cache in front of the API must
	// key on it or one caller's CORS headers get served to another.
	w.Header().Add("Vary", "Origin")

	if allowed := allowedOrigin(r.Header.Get("Origin")); allowed != "" {
		w.Header().Set("Access-Control-Allow-Origin", allowed)
		w.Header().Set("Access-Control-Allow-Credentials", "true")
	}
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, PATCH, OPTIONS")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
	w.Header().Set("Access-Control-Max-Age", "3600")

	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusNoContent)
		return true
	}
	return false
}

func allowedOrigin(origin string) string {
	if origin == "" {
		return ""
	}

	permitted := []string{
		"http://localhost:3000",
		"http://localhost:5173",
		"http://127.0.0.1:3000",
		"http://127.0.0.1:5173",
	}
	// FRONTEND_URL accepts a comma-separated list so preview deployments and
	// a custom domain can both be allowed.
	for _, entry := range strings.Split(os.Getenv("FRONTEND_URL"), ",") {
		if trimmed := strings.TrimRight(strings.TrimSpace(entry), "/"); trimmed != "" {
			permitted = append(permitted, trimmed)
		}
	}
	// Vercel injects the deployment's own URL; same-origin calls never send an
	// Origin header, but preview aliases do.
	if vercelURL := strings.TrimSpace(os.Getenv("VERCEL_URL")); vercelURL != "" {
		permitted = append(permitted, "https://"+vercelURL)
	}

	origin = strings.TrimRight(origin, "/")
	for _, p := range permitted {
		if origin == p {
			return origin
		}
	}
	return ""
}

// JSON writes v as JSON with the given status code.
func JSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

// Error writes a JSON error response.
func Error(w http.ResponseWriter, status int, message string) {
	JSON(w, status, map[string]string{"error": message})
}

// MethodNotAllowed returns 405.
func MethodNotAllowed(w http.ResponseWriter) {
	Error(w, http.StatusMethodNotAllowed, "method not allowed")
}
