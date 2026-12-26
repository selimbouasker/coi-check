import { beforeEach, describe, expect, it, vi } from "vitest";
import { extractCertificate } from "@/extraction/extractCertificate";
import { DEFAULT_REQUIREMENTS } from "@/rules/requirements";
import { POST } from "./route";

vi.mock("@/extraction/extractCertificate", () => ({
  extractCertificate: vi.fn(),
  UnreadableCertificateError: class extends Error {},
}));

const JPEG = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0x00])], { type: "image/jpeg" });

function send({ key = "test-key", requirements = JSON.stringify(DEFAULT_REQUIREMENTS), date = "2026-12-04" } = {}) {
  const body = new FormData();
  body.append("page", JPEG, "page.jpg");
  body.append("requirements", requirements);
  body.append("date", date);
  return POST(new Request("http://localhost/api/check", { method: "POST", headers: { Authorization: `Bearer ${key}` }, body }));
}

describe("POST /api/check", () => {
  beforeEach(() => {
    vi.stubEnv("COICHECK_API_KEY", "test-key");
    vi.mocked(extractCertificate).mockReset().mockResolvedValue({
      insuredName: "Blue Heron Plumbing Inc.",
      producerName: null,
      generalLiability: null,
      autoLiability: null,
      umbrella: null,
      workersCompensation: null,
    });
  });

  it("returns the insured company and the checks", async () => {
    const response = await send();
    expect(response.status).toBe(200);
    const { insuredName, checks } = await response.json();
    expect(insuredName).toBe("Blue Heron Plumbing Inc.");
    expect(checks).toContainEqual(expect.objectContaining({ id: "wc-period", status: "missing" }));
  });

  it("refuses a wrong key before calling the AI", async () => {
    expect((await send({ key: "other" })).status).toBe(401);
    expect(extractCertificate).not.toHaveBeenCalled();
  });

  it("refuses everyone when no key is configured", async () => {
    vi.stubEnv("COICHECK_API_KEY", "");
    expect((await send({ key: "" })).status).toBe(401);
  });

  it.each([
    ["broken requirements", { requirements: "{" }],
    ["incomplete requirements", { requirements: "{}" }],
    ["an invalid date", { date: "today" }],
  ])("refuses %s before calling the AI", async (_case, fields) => {
    expect((await send(fields)).status).toBe(400);
    expect(extractCertificate).not.toHaveBeenCalled();
  });
});
