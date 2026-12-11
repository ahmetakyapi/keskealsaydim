package finance

import (
	"reflect"
	"strings"
	"testing"
)

func TestNormalizeStoredSymbol(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output string
	}{
		{name: "known bist bare", input: "thyao", output: "THYAO"},
		{name: "known bist yahoo format", input: "  thyao.is ", output: "THYAO"},
		{name: "us ticker stays same", input: "aapl", output: "AAPL"},
		{name: "unknown yahoo suffix stays same", input: "HEKTS.IS", output: "HEKTS.IS"},
		{name: "empty", input: "   ", output: ""},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := NormalizeStoredSymbol(tt.input); got != tt.output {
				t.Fatalf("expected %q, got %q", tt.output, got)
			}
		})
	}
}

func TestSymbolVariants(t *testing.T) {
	tests := []struct {
		name   string
		input  string
		output []string
	}{
		{name: "known bist", input: "THYAO.IS", output: []string{"THYAO", "THYAO.IS"}},
		{name: "us ticker", input: "AAPL", output: []string{"AAPL"}},
		{name: "empty", input: " ", output: nil},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := SymbolVariants(tt.input); !reflect.DeepEqual(got, tt.output) {
				t.Fatalf("expected %v, got %v", tt.output, got)
			}
		})
	}
}

func TestValidSymbol(t *testing.T) {
	valid := []string{"THYAO", "AAPL", "BRK-B", "^GSPC", "USDTRY=X", "GC=F", "XU100.IS", "M&M.NS"}
	for _, symbol := range valid {
		if !ValidSymbol(NormalizeStoredSymbol(symbol)) {
			t.Errorf("expected %q to be valid", symbol)
		}
	}

	invalid := []string{
		"", ".", "..", "AAPL/../x", "AAPL?x=1", "AAPL#", "A B", "ŞİŞE",
		"<script>", strings.Repeat("A", MaxSymbolLength+1),
	}
	for _, symbol := range invalid {
		if ValidSymbol(NormalizeStoredSymbol(symbol)) {
			t.Errorf("expected %q to be rejected", symbol)
		}
	}
}
