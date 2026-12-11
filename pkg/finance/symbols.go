package finance

import "strings"

// NormalizeStoredSymbol converts supported BIST symbols to a single stored form.
// We keep user-managed BIST symbols without the Yahoo ".IS" suffix so
// watchlist/portfolio/compare data stays consistent across inputs.
func NormalizeStoredSymbol(symbol string) string {
	symbol = strings.ToUpper(strings.TrimSpace(symbol))
	if symbol == "" {
		return ""
	}

	if bare, ok := normalizeBISTSymbol(symbol); ok {
		return bare
	}

	return symbol
}

// SymbolVariants returns equivalent stored/query variants for duplicate checks.
func SymbolVariants(symbol string) []string {
	canonical := NormalizeStoredSymbol(symbol)
	if canonical == "" {
		return nil
	}

	if _, ok := bistSymbols[canonical]; ok {
		return []string{canonical, canonical + ".IS"}
	}

	return []string{canonical}
}

func normalizeBISTSymbol(symbol string) (string, bool) {
	if strings.HasSuffix(symbol, ".IS") {
		bare := strings.TrimSuffix(symbol, ".IS")
		_, ok := bistSymbols[bare]
		return bare, ok
	}

	_, ok := bistSymbols[symbol]
	return symbol, ok
}

// MaxSymbolLength matches the VARCHAR(20) symbol columns.
const MaxSymbolLength = 20

// ValidSymbol reports whether a normalized symbol has the shape of a ticker
// (THYAO, AAPL, BRK-B, ^GSPC, USDTRY=X, GC=F, XU100.IS). Anything else is
// rejected before it reaches Yahoo, the cache or the database, so arbitrary
// strings cannot be stored or fanned out as upstream requests.
func ValidSymbol(symbol string) bool {
	if symbol == "" || len(symbol) > MaxSymbolLength {
		return false
	}
	for _, r := range symbol {
		switch {
		case r >= 'A' && r <= 'Z', r >= '0' && r <= '9':
		case r == '.', r == '-', r == '^', r == '=', r == '&', r == '_':
		default:
			return false
		}
	}
	// "." and ".." would turn the Yahoo path into a parent-directory reference.
	return strings.Trim(symbol, ".") != ""
}
