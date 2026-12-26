/** A rectangle on a page, as fractions of the page size, origin at the top left. */
export type Box = { x: number; y: number; width: number; height: number };

export type TextItem = Box & { text: string };

/**
 * Finds where a quote is printed on a page.
 * Returns null when it is absent or appears more than once: no highlight is better than a wrong one.
 */
export function locateQuote(quote: string, items: TextItem[]): Box | null {
  const needle = normalize(quote);
  if (!needle) return null;

  const { text, owners } = joinItems(inReadingOrder(items));
  const start = text.indexOf(needle);
  if (start === -1 || text.indexOf(needle, start + 1) !== -1) return null;

  return surround(owners.slice(start, start + needle.length));
}

/** Drops spacing and punctuation, which the AI and the PDF rarely write the same way. */
function normalize(text: string): string {
  return text.toLowerCase().replace(/[^\p{L}\p{N}$]/gu, "");
}

/** Joins the items into one string and remembers which item each character came from. */
function joinItems(items: TextItem[]): { text: string; owners: TextItem[] } {
  let text = "";
  const owners: TextItem[] = [];
  for (const item of items) {
    const normalized = normalize(item.text);
    text += normalized;
    for (let i = 0; i < normalized.length; i++) owners.push(item);
  }
  return { text, owners };
}

/** Sorts items line by line, then left to right. PDFs store them in any order. */
function inReadingOrder(items: TextItem[]): TextItem[] {
  const lines: TextItem[][] = [];
  for (const item of [...items].sort((a, b) => middle(a) - middle(b))) {
    const line = lines.at(-1);
    if (line?.[0] && middle(item) - middle(line[0]) < line[0].height / 2) line.push(item);
    else lines.push([item]);
  }
  return lines.flatMap((line) => line.sort((a, b) => a.x - b.x));
}

function middle(box: Box): number {
  return box.y + box.height / 2;
}

function surround(boxes: Box[]): Box {
  const left = Math.min(...boxes.map((box) => box.x));
  const top = Math.min(...boxes.map((box) => box.y));
  const right = Math.max(...boxes.map((box) => box.x + box.width));
  const bottom = Math.max(...boxes.map((box) => box.y + box.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
}
