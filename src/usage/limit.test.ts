import { expect, test } from "vitest";
import { type Count, memoryCounter } from "./counter";
import { refuseReading } from "./limit";

const TODAY = new Date("2026-12-26T10:00:00Z");
const TOMORROW = new Date("2026-12-27T10:00:00Z");

async function read(times: number, visitor: string, count: Count, now = TODAY) {
  let answer: string | null = null;
  for (let i = 0; i < times; i++) answer = await refuseReading(visitor, now, count);
  return answer;
}

test("a visitor gets 10 checks a day", async () => {
  const count = memoryCounter();
  expect(await read(10, "a", count)).toBeNull();
  expect(await read(1, "a", count)).toContain("your 10 checks");
  expect(await read(1, "a", count, TOMORROW)).toBeNull();
});

test("everyone together gets 50 checks a day, and a blocked visitor does not use them", async () => {
  const count = memoryCounter();
  await read(1000, "a", count);
  for (const visitor of ["b", "c", "d", "e"]) expect(await read(10, visitor, count)).toBeNull();
  expect(await read(1, "late", count)).toContain("limit for today");
});
