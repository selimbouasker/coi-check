import { describe, expect, it } from "vitest";
import { locateEvidence } from "./locateEvidence";

const area = { left: 100, top: 200, right: 300, bottom: 220 };
const evidence = { page: 1, quote: "EACH OCCURRENCE", area };
const scan = { items: [], width: 1000, height: 2000 };

describe("locateEvidence", () => {
  it("uses the area given by the AI on a scan", () => {
    expect(locateEvidence(evidence, scan)).toEqual({ x: 0.1, y: 0.1, width: 0.2, height: 0.01 });
  });

  it("ignores an area outside the page or without a surface", () => {
    expect(locateEvidence({ ...evidence, area: { ...area, right: 1001 } }, scan)).toBeNull();
    expect(locateEvidence({ ...evidence, area: { ...area, bottom: 200 } }, scan)).toBeNull();
  });

  it("trusts the printed text over the AI when the page has text", () => {
    const item = { text: "EACH OCCURRENCE", x: 0.5, y: 0.5, width: 0.2, height: 0.01 };
    expect(locateEvidence(evidence, { ...scan, items: [item] })?.x).toBe(0.5);
    expect(locateEvidence({ ...evidence, quote: "OTHER" }, { ...scan, items: [item] })).toBeNull();
  });
});
