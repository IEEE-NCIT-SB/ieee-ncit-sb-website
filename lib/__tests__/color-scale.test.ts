import { describe, expect, it } from "vitest";
import {
  buildPaletteVars,
  deriveShadeScale,
  isIeeeDefaultPalette,
  mixHex,
  normalizeHex,
} from "../tenant/color";
import type { BrandPalette } from "../tenant/types";

describe("normalizeHex", () => {
  it("normalises 6- and 3-digit hex to lowercase #rrggbb", () => {
    expect(normalizeHex("#00629B")).toBe("#00629b");
    expect(normalizeHex("00629b")).toBe("#00629b");
    expect(normalizeHex("#FFF")).toBe("#ffffff");
    expect(normalizeHex("  #00B5E2  ")).toBe("#00b5e2");
  });

  it("returns null for non-hex input", () => {
    expect(normalizeHex("rebeccapurple")).toBeNull();
    expect(normalizeHex("#12345")).toBeNull();
    expect(normalizeHex("")).toBeNull();
  });
});

describe("mixHex", () => {
  it("mixes linearly toward the second colour", () => {
    expect(mixHex("#000000", "#ffffff", 0.5)).toBe("#808080");
    expect(mixHex("#000000", "#ffffff", 0)).toBe("#000000");
    expect(mixHex("#000000", "#ffffff", 1)).toBe("#ffffff");
  });

  it("never throws on unparseable input", () => {
    expect(mixHex("nonsense", "#ffffff", 0.5)).toBe("#ffffff");
    expect(mixHex("#ffffff", "nonsense", 0.5)).toBe("#ffffff");
  });
});

describe("deriveShadeScale", () => {
  const scale = deriveShadeScale("#00629b");

  it("uses the base for shade 500 and exposes all ten steps", () => {
    expect(scale[500]).toBe("#00629b");
    expect(Object.keys(scale).sort()).toEqual(
      ["100", "200", "300", "400", "50", "500", "600", "700", "800", "900"].sort(),
    );
  });

  it("applies the exact design §1.1 mix ratios", () => {
    // 50 = mix(base, #fff, 0.92)
    expect(scale[50]).toBe(mixHex("#00629b", "#ffffff", 0.92));
    expect(scale[50]).toBe("#ebf2f7");
    // 400 = mix(base, #fff, 0.30)
    expect(scale[400]).toBe(mixHex("#00629b", "#ffffff", 0.3));
    // 600 = mix(base, #000, 0.14)
    expect(scale[600]).toBe(mixHex("#00629b", "#000000", 0.14));
    expect(scale[600]).toBe("#005485");
    // 900 = mix(base, #000, 0.56)
    expect(scale[900]).toBe(mixHex("#00629b", "#000000", 0.56));
    expect(scale[900]).toBe("#002b44");
  });
});

describe("buildPaletteVars", () => {
  it("emits base vars plus both scales", () => {
    const palette: BrandPalette = { primary: "#ff0000", navy: "#111111", accent: "#00ff00" };
    const vars = buildPaletteVars(palette);
    expect(vars["--ieee-blue"]).toBe("#ff0000");
    expect(vars["--ieee-navy"]).toBe("#111111");
    expect(vars["--ieee-cyan"]).toBe("#00ff00");
    expect(vars["--ieee-blue-500"]).toBe("#ff0000");
    expect(vars["--ieee-cyan-500"]).toBe("#00ff00");
    expect(vars["--ieee-blue-50"]).toBe(mixHex("#ff0000", "#ffffff", 0.92));
    expect(vars["--ieee-cyan-900"]).toBe(mixHex("#00ff00", "#000000", 0.56));
  });

  it("lets per-shade overrides win", () => {
    const palette: BrandPalette = {
      primary: "#ff0000",
      navy: "#111111",
      accent: "#00ff00",
      shadeOverrides: { "blue-500": "#123456" },
    };
    const vars = buildPaletteVars(palette);
    expect(vars["--ieee-blue-500"]).toBe("#123456");
  });
});

describe("isIeeeDefaultPalette", () => {
  it("is true for the IEEE defaults regardless of hex case", () => {
    expect(
      isIeeeDefaultPalette({ primary: "#00629B", navy: "#002855", accent: "#00B5E2" }),
    ).toBe(true);
  });

  it("is false when any role differs or a shade override is present", () => {
    expect(
      isIeeeDefaultPalette({ primary: "#ff0000", navy: "#002855", accent: "#00b5e2" }),
    ).toBe(false);
    expect(
      isIeeeDefaultPalette({
        primary: "#00629b",
        navy: "#002855",
        accent: "#00b5e2",
        shadeOverrides: { "blue-50": "#eeeeee" },
      }),
    ).toBe(false);
  });
});
