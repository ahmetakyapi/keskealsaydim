package replay

import (
	"errors"
	"testing"

	"keskealsaydim/pkg/finance"
)

func TestBuildSpendsTheSameLiraOnTheSameDays(t *testing.T) {
	prices := map[string]Series{
		"AAA": {Dates: []string{"2026-01-05", "2026-01-06", "2026-01-07"}, Values: []float64{10, 12, 15}},
		"ALT": {Dates: []string{"2026-01-05", "2026-01-06", "2026-01-07"}, Values: []float64{100, 50, 200}},
	}
	lots := []Lot{
		{Symbol: "AAA", Date: "2026-01-05", Quantity: 10, CostTRY: 100},
		{Symbol: "AAA", Date: "2026-01-06", Quantity: 10, CostTRY: 120},
	}

	got := Build(lots, prices, []string{"ALT"}, 100)
	if len(got) != 3 {
		t.Fatalf("got %d points, want 3", len(got))
	}
	// Day one holds only the first lot; the later purchase must not leak back.
	if got[0].Value != 100 || got[0].Alt["ALT"] != 100 {
		t.Fatalf("day 1 = %+v, want 100 on both sides", got[0])
	}
	// 100/100*200 + 120/50*200
	if last := got[2]; last.Value != 300 || last.Alt["ALT"] != 680 {
		t.Fatalf("last day = %+v, want 300 and 680", last)
	}
}

func TestBuildLeavesOutLotsWithoutPrices(t *testing.T) {
	got := Build([]Lot{{Symbol: "GONE", Date: "2026-01-05", Quantity: 1, CostTRY: 10}}, nil, nil, 10)
	if len(got) != 0 {
		t.Fatalf("got %v, want no points", got)
	}
}

func TestSeriesOnFillsClosedDays(t *testing.T) {
	s := Series{Dates: []string{"2026-01-02", "2026-01-05"}, Values: []float64{1, 2}}
	for date, want := range map[string]float64{"2026-01-01": 1, "2026-01-04": 1, "2026-01-05": 2, "2026-02-01": 2} {
		if got := s.On(date); got != want {
			t.Errorf("On(%s) = %v, want %v", date, got, want)
		}
	}
}

func TestLoadConvertsAtEachDaysRateAndDropsUnconvertible(t *testing.T) {
	src := Source{
		History: func(symbol, _, _, _ string) (*finance.History, error) {
			currency := "USD"
			if symbol == "ODD" {
				currency = "XXX"
			}
			return &finance.History{Currency: currency, Data: []finance.HistoryPoint{
				{Date: "2026-01-05", Close: 10}, {Date: "2026-01-06", Close: 10},
			}}, nil
		},
		Rates: func(currency, _, _ string) (*finance.RateSeries, error) {
			if currency != "USD" {
				return nil, errors.New("unsupported")
			}
			return finance.NewRateSeriesForTest("USD", map[string]float64{"2026-01-05": 40, "2026-01-06": 50}), nil
		},
	}
	got, _ := src.Load([]string{"USA", "ODD"}, "2026-01-05", "2026-01-06", false)
	if v := got["USA"].Values; len(v) != 2 || v[0] != 400 || v[1] != 500 {
		t.Fatalf("USA = %v, want [400 500]", v)
	}
	if _, ok := got["ODD"]; ok {
		t.Fatal("a series without a rate must be left out, not shown unconverted")
	}
}
