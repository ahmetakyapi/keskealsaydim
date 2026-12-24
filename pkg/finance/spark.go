package finance

import (
	"context"
	"encoding/json"
	"fmt"
	"net/url"
	"strings"
	"sync"
)

// sparkBatch is the most symbols Yahoo's spark endpoint answers in one call.
const sparkBatch = 20

type sparkEntry struct {
	Close []*float64 `json:"close"`
}

// GetSparks returns about a month of daily closes per symbol for row-sized
// charts. One batched request covers twenty symbols, so a whole market list
// costs a handful of calls instead of one history request per row. Symbols
// Yahoo does not know are simply absent from the result.
func GetSparks(ctx context.Context, symbols []string) (map[string][]float64, error) {
	inputs := make(map[string]string, len(symbols))
	yahoo := make([]string, 0, len(symbols))
	for _, symbol := range symbols {
		y := toYahooSymbol(symbol)
		if _, seen := inputs[y]; seen || y == "" {
			continue
		}
		inputs[y] = symbol
		yahoo = append(yahoo, y)
	}

	var (
		mu      sync.Mutex
		wg      sync.WaitGroup
		lastErr error
		out     = make(map[string][]float64, len(yahoo))
	)
	for start := 0; start < len(yahoo); start += sparkBatch {
		batch := yahoo[start:min(start+sparkBatch, len(yahoo))]
		wg.Add(1)
		go func() {
			defer wg.Done()
			body, err := fetch(ctx, fmt.Sprintf(
				"https://query1.finance.yahoo.com/v8/finance/spark?symbols=%s&range=1mo&interval=1d",
				url.QueryEscape(strings.Join(batch, ",")),
			))
			var parsed map[string][]float64
			if err == nil {
				parsed, err = parseSparks(body)
			}

			mu.Lock()
			defer mu.Unlock()
			if err != nil {
				lastErr = err
				return
			}
			for y, closes := range parsed {
				if input, ok := inputs[y]; ok {
					out[input] = closes
				}
			}
		}()
	}
	wg.Wait()

	if len(out) == 0 && lastErr != nil {
		return nil, lastErr
	}
	return out, nil
}

// parseSparks drops the null closes Yahoo sends for halted days; a zero there
// would draw a cliff to the bottom of the chart.
func parseSparks(body []byte) (map[string][]float64, error) {
	var raw map[string]sparkEntry
	if err := json.Unmarshal(body, &raw); err != nil {
		return nil, err
	}
	out := make(map[string][]float64, len(raw))
	for symbol, entry := range raw {
		closes := make([]float64, 0, len(entry.Close))
		for _, c := range entry.Close {
			if c != nil && *c > 0 {
				closes = append(closes, round4(*c))
			}
		}
		if len(closes) >= 2 {
			out[symbol] = closes
		}
	}
	return out, nil
}
