import api from './api';
import { normalizeSparks } from '@/lib/api-normalizers';
import { companyName } from '@/lib/symbols';
import type { StockPrice, StockSearchResult, StockHistory } from '@/types';

export const stockService = {
  async search(query: string): Promise<StockSearchResult[]> {
    const response = await api.get<StockSearchResult[]>('/stocks/search', {
      params: { q: query },
    });
    return response.data.map((item) => ({
      ...item,
      name: companyName(item.symbol, item.name),
    }));
  },

  async getPrice(symbol: string): Promise<StockPrice> {
    const response = await api.get<StockPrice>(`/stocks/${symbol}/price`);
    return {
      ...response.data,
      name: companyName(response.data.symbol, response.data.name),
    };
  },

  /** About a month of closes per symbol, in one request for the whole screen. */
  async getSparks(symbols: string[]): Promise<Record<string, number[]>> {
    const response = await api.get<Record<string, number[]>>('/stocks/spark', {
      params: { symbols: symbols.join(',') },
    });
    return normalizeSparks(response.data);
  },

  async getHistory(
    symbol: string,
    from: string,
    to: string,
    interval = '1d'
  ): Promise<StockHistory> {
    const response = await api.get<StockHistory>(`/stocks/${symbol}/history`, {
      params: { from, to, interval },
    });
    return response.data;
  },
};
