import { describe, expect, it } from "vitest";
import { buildProductWhere } from "../src/modules/products/products.repository.js";

describe("buildProductWhere", () => {
  it("lista apenas produtos ativos por padrao", () => {
    expect(buildProductWhere()).toMatchObject({ active: true });
  });

  it("permite incluir inativos quando solicitado", () => {
    expect(buildProductWhere({ includeInactive: true }).active).toBeUndefined();
  });
});
