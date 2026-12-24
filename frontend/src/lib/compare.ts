import { formatPrice, BASE_CURRENCY } from './format';

/**
 * A compare leg's share price as its own market quotes it. The API returns
 * prices in TRY, and printing them with the instrument's currency showed
 * NVIDIA at "$1.437,96" on a day it closed at $48,79. Scenarios saved before
 * the API sent rates stay in TRY, which is what their numbers are.
 */
export function legPrice(priceTry: number, rate: number | undefined, currency: string): string {
  if (currency === BASE_CURRENCY || !rate || rate <= 0) return formatPrice(priceTry);
  return formatPrice(priceTry / rate, currency);
}
