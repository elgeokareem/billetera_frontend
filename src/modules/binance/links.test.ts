import { describe, expect, it } from "vitest";
import { binanceApiManagementUrl } from "./links";

describe("binanceApiManagementUrl", () => {
  it("uses the Spanish path for Spanish, including a region", () => {
    expect(binanceApiManagementUrl("es")).toBe(
      "https://www.binance.com/es/my/settings/api-management",
    );
    expect(binanceApiManagementUrl("es-ES")).toBe(
      "https://www.binance.com/es/my/settings/api-management",
    );
  });

  it("uses the English path for everything else", () => {
    expect(binanceApiManagementUrl("en")).toBe(
      "https://www.binance.com/en/my/settings/api-management",
    );
    expect(binanceApiManagementUrl("fr")).toBe(
      "https://www.binance.com/en/my/settings/api-management",
    );
  });
});
