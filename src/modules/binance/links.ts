/** Binance's API Management page, in the app's language: Spanish for `es` and `es-*`, English for everything else. */
export function binanceApiManagementUrl(language: string) {
  const locale = language.toLowerCase().startsWith("es") ? "es" : "en";
  return `https://www.binance.com/${locale}/my/settings/api-management`;
}
