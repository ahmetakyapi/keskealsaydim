package finance

import "testing"

func TestParseSparksDropsNullAndShortSeries(t *testing.T) {
	got, err := parseSparks([]byte(`{
		"THYAO.IS": {"close": [300.5, null, 0, 302.25]},
		"DEAD": {"close": [null, 12]}
	}`))
	if err != nil {
		t.Fatal(err)
	}
	if closes := got["THYAO.IS"]; len(closes) != 2 || closes[0] != 300.5 || closes[1] != 302.25 {
		t.Fatalf("THYAO.IS = %v, want the two real closes", closes)
	}
	if _, ok := got["DEAD"]; ok {
		t.Fatal("a single close is not a chart and should be dropped")
	}
}
