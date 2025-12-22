import { describe, expect, it } from "vitest";

describe("Example test suite", () => {
  it("should pass a simple test", () => {
    expect(1 + 1).toBe(2);
  });

  it("should handle string operations", () => {
    const name = "GarmentLoop";
    expect(name).toContain("Garment");
    expect(name.toLowerCase()).toBe("garmentloop");
  });

  it("should handle array operations", () => {
    const categories = ["Jackets", "Hoodies", "T-Shirts"];
    expect(categories).toHaveLength(3);
    expect(categories).toContain("Jackets");
  });

  it("should handle object operations", () => {
    const product = {
      name: "Winter Jacket",
      price: 5999,
      currency: "PKR",
    };
    expect(product).toHaveProperty("name", "Winter Jacket");
    expect(product.price).toBeGreaterThan(0);
  });
});
