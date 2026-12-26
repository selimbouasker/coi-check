import { readFile } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { beforeAll, describe, expect, it } from "vitest";
import { locateQuote, type TextItem } from "./locateQuote";
import { readTextItems } from "./readTextItems";

async function itemsOf(sample: string): Promise<TextItem[]> {
  const data = new Uint8Array(await readFile(`public/samples/${sample}`));
  const pdf = await getDocument({ data }).promise;
  return readTextItems(await pdf.getPage(1));
}

describe("locateQuote on a sample certificate", () => {
  let items: TextItem[];
  beforeAll(async () => {
    items = await itemsOf("compliant.pdf");
  });

  it("finds an amount next to its label, in the limits column", () => {
    const box = locateQuote("GENERAL AGGREGATE $2,000,000", items);
    expect(box?.x).toBeGreaterThan(0.65);
    expect(box?.width).toBeLessThan(0.3);
    expect(box?.height).toBeLessThan(0.02);
  });

  it("finds policy dates across several columns", () => {
    expect(locateQuote("BAP-8810-3345 07/01/2026 07/01/2027", items)).not.toBeNull();
  });

  it("tells two policies apart when the quote starts at the policy number", () => {
    const general = locateQuote("CGL-4471-2098 07/01/2026 07/01/2027 EACH OCCURRENCE $ 1,000,000", items);
    const umbrella = locateQuote("UMB-4471-5520 07/01/2026 07/01/2027 EACH OCCURRENCE $ 5,000,000", items);
    expect(general!.y).toBeLessThan(umbrella!.y);
  });

  it("does not choose between several matches", () => {
    expect(locateQuote("$ 1,000,000", items)).toBeNull();
  });

  it("does not match the end of a larger amount", () => {
    const item = { text: "$ 1,500,000", x: 0, y: 0, width: 1, height: 1 };
    expect(locateQuote("$ 500,000", [item])).toBeNull();
  });

  it("returns null for text that is not on the page, or on a scan", () => {
    expect(locateQuote("GENERAL AGGREGATE $ 9,000,000", items)).toBeNull();
    expect(locateQuote("GENERAL AGGREGATE $ 2,000,000", [])).toBeNull();
  });
});
