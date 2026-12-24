// Package replay values money over time: what a set of purchases was worth on
// each day, and what the same money would have become somewhere else.
package replay

import (
	"math"
	"sort"
	"sync"
	"time"

	"keskealsaydim/pkg/finance"
)

// maxConcurrentLoads keeps the upstream burst below Yahoo's rate limit.
const maxConcurrentLoads = 6

// Series is a daily TRY price series, ascending by date.
type Series struct {
	Dates  []string
	Values []float64
}

// On returns the value on a date, or the last one before it when that market
// was closed. A date before the series starts gets the first known value.
func (s Series) On(date string) float64 {
	if len(s.Dates) == 0 {
		return 0
	}
	i := sort.SearchStrings(s.Dates, date)
	if i < len(s.Dates) && s.Dates[i] == date {
		return s.Values[i]
	}
	if i == 0 {
		return s.Values[0]
	}
	return s.Values[i-1]
}

// Source is where prices and rates come from; tests replace it.
type Source struct {
	History func(symbol, from, to, interval string) (*finance.History, error)
	Rates   func(currency, from, to string) (*finance.RateSeries, error)
}

// Live reads from Yahoo.
var Live = Source{History: finance.GetHistory, Rates: finance.RateSeriesToTRY}

// Load fetches every symbol in TRY at each day's own rate. Symbols that fail
// are absent from the result. `adjusted` counts dividends as reinvested.
func (src Source) Load(symbols []string, from, to string, adjusted bool) (map[string]Series, map[string]*finance.RateSeries) {
	var (
		mu    sync.Mutex
		wg    sync.WaitGroup
		sem   = make(chan struct{}, maxConcurrentLoads)
		hists = make(map[string]*finance.History, len(symbols))
		seen  = make(map[string]bool, len(symbols))
	)
	for _, symbol := range symbols {
		if seen[symbol] {
			continue
		}
		seen[symbol] = true
		wg.Add(1)
		go func(s string) {
			defer wg.Done()
			sem <- struct{}{}
			defer func() { <-sem }()
			h, err := src.History(s, from, to, "1d")
			if err != nil || h == nil || len(h.Data) < 2 {
				return
			}
			mu.Lock()
			hists[s] = h
			mu.Unlock()
		}(symbol)
	}
	wg.Wait()

	// One rate series per currency, not one per symbol.
	rates := map[string]*finance.RateSeries{
		"":                   finance.ConstantRateSeries(1),
		finance.BaseCurrency: finance.ConstantRateSeries(1),
	}
	for _, h := range hists {
		if _, ok := rates[h.Currency]; ok {
			continue
		}
		loaded, err := src.Rates(h.Currency, from, to)
		if err != nil {
			loaded = nil
		}
		rates[h.Currency] = loaded
	}

	out := make(map[string]Series, len(hists))
	for symbol, h := range hists {
		rate := rates[h.Currency]
		if rate == nil {
			// Without a rate the value would be off by the whole exchange rate.
			continue
		}
		out[symbol] = toSeries(h, rate, adjusted)
	}

	bySymbol := make(map[string]*finance.RateSeries, len(hists))
	for symbol, h := range hists {
		if rates[h.Currency] != nil {
			bySymbol[symbol] = rates[h.Currency]
		}
	}
	return out, bySymbol
}

func toSeries(h *finance.History, rate *finance.RateSeries, adjusted bool) Series {
	s := Series{
		Dates:  make([]string, 0, len(h.Data)),
		Values: make([]float64, 0, len(h.Data)),
	}
	for _, p := range h.Data {
		price := p.Close
		if adjusted && p.AdjClose > 0 {
			price = p.AdjClose
		}
		if price <= 0 || len(p.Date) < 10 {
			continue
		}
		date := p.Date[:10]
		value := price * rate.On(date)
		// Yahoo repeats the current day once as a bar and once as the live tick.
		if n := len(s.Dates); n > 0 && s.Dates[n-1] >= date {
			s.Values[n-1] = value
			continue
		}
		s.Dates = append(s.Dates, date)
		s.Values = append(s.Values, value)
	}
	return s
}

// Lot is one purchase. CostTRY is what it cost in lira on the day.
type Lot struct {
	Symbol   string
	Date     string
	Quantity float64
	CostTRY  float64
}

// Point is one day of the replay: the lots' own value plus, per alternative,
// what the same lira spent on the same days would be worth there.
type Point struct {
	Date  string             `json:"date"`
	Value float64            `json:"value"`
	Alt   map[string]float64 `json:"alt"`
}

// Build replays the lots from the first purchase on. Lots whose symbol has no
// series are left out of both sides so the comparison stays like for like.
func Build(lots []Lot, prices map[string]Series, alternatives []string, maxPoints int) []Point {
	usable := make([]Lot, 0, len(lots))
	first := ""
	for _, lot := range lots {
		if len(prices[lot.Symbol].Dates) == 0 || lot.Quantity <= 0 || lot.CostTRY <= 0 {
			continue
		}
		usable = append(usable, lot)
		if first == "" || lot.Date < first {
			first = lot.Date
		}
	}
	if len(usable) == 0 {
		return []Point{}
	}

	dates := calendar(usable, prices, first)
	dates = Thin(dates, maxPoints)

	points := make([]Point, 0, len(dates))
	for _, date := range dates {
		p := Point{Date: date, Alt: make(map[string]float64, len(alternatives))}
		for _, lot := range usable {
			if lot.Date > date {
				continue
			}
			p.Value += lot.Quantity * prices[lot.Symbol].On(date)
			for _, alt := range alternatives {
				if start := prices[alt].On(lot.Date); start > 0 {
					p.Alt[alt] += lot.CostTRY / start * prices[alt].On(date)
				}
			}
		}
		p.Value = round2(p.Value)
		for k, v := range p.Alt {
			p.Alt[k] = round2(v)
		}
		points = append(points, p)
	}
	return points
}

// calendar is every weekday on which at least one held symbol traded.
func calendar(lots []Lot, prices map[string]Series, first string) []string {
	set := map[string]bool{first: true}
	for _, lot := range lots {
		for _, d := range prices[lot.Symbol].Dates {
			if d < first || isWeekend(d) {
				continue
			}
			set[d] = true
		}
	}
	dates := make([]string, 0, len(set))
	for d := range set {
		dates = append(dates, d)
	}
	sort.Strings(dates)
	return dates
}

func isWeekend(date string) bool {
	t, err := time.Parse("2006-01-02", date)
	if err != nil {
		return false
	}
	return t.Weekday() == time.Saturday || t.Weekday() == time.Sunday
}

// Thin keeps the first and last item and spaces the rest evenly.
func Thin[T any](items []T, limit int) []T {
	if limit < 2 || len(items) <= limit {
		return items
	}
	out := make([]T, 0, limit)
	step := float64(len(items)-1) / float64(limit-1)
	for i := 0; i < limit; i++ {
		out = append(out, items[int(math.Round(float64(i)*step))])
	}
	return out
}

func round2(v float64) float64 { return math.Round(v*100) / 100 }
