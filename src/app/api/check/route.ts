import { createHash, timingSafeEqual } from "node:crypto";
import { extractCertificate } from "@/extraction/extractCertificate";
import { InvalidUploadError, readPageImages } from "@/extraction/readPageImages";
import { checkCertificate } from "@/rules/checkCertificate";
import { isIsoDate } from "@/rules/format";
import type { Requirements } from "@/rules/requirements";
import { requirementsSchema } from "@/rules/requirementsSchema";
import { errorResponse } from "../errorResponse";

export const maxDuration = 60;

/** For other programs: receives page images, requirements and a date, returns the checks. Nothing is stored. */
export async function POST(request: Request): Promise<Response> {
  if (!hasValidKey(request)) return Response.json({ error: "Wrong or missing key." }, { status: 401 });
  try {
    const form = await request.formData();
    const requirements = readRequirements(form.get("requirements"));
    const date = readDate(form.get("date"));
    const certificate = await extractCertificate(await readPageImages(form.getAll("page")));
    return Response.json({
      insuredName: certificate.insuredName,
      checks: checkCertificate(certificate, requirements, date),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

function hasValidKey(request: Request): boolean {
  const key = process.env.COICHECK_API_KEY;
  if (!key) return false;
  // Hashes have the same length, and comparing them takes the same time wherever they differ.
  const hash = (text: string) => createHash("sha256").update(text).digest();
  return timingSafeEqual(hash(request.headers.get("Authorization") ?? ""), hash(`Bearer ${key}`));
}

function readRequirements(entry: FormDataEntryValue | null): Requirements {
  try {
    return requirementsSchema.parse(JSON.parse(String(entry)));
  } catch {
    throw new InvalidUploadError("The requirements are missing or incomplete.");
  }
}

function readDate(entry: FormDataEntryValue | null): string {
  if (typeof entry !== "string" || !isIsoDate(entry)) throw new InvalidUploadError("The date must be YYYY-MM-DD.");
  return entry;
}
