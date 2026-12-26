import Anthropic from "@anthropic-ai/sdk";
import { extractCertificate, UnreadableCertificateError } from "@/extraction/extractCertificate";
import { InvalidUploadError, readPageImages } from "@/extraction/readPageImages";

export const maxDuration = 60;

/** Receives page images, returns the certificate read by the AI. Nothing is stored. */
export async function POST(request: Request): Promise<Response> {
  try {
    const form = await request.formData();
    const pages = await readPageImages(form.getAll("page"));
    return Response.json(await extractCertificate(pages));
  } catch (error) {
    return errorResponse(error);
  }
}

function errorResponse(error: unknown): Response {
  if (error instanceof InvalidUploadError) {
    return Response.json({ error: error.message }, { status: 400 });
  }
  if (error instanceof Anthropic.RateLimitError) {
    return Response.json({ error: "Too many checks right now. Try again in a minute." }, { status: 429 });
  }
  console.error("Extraction failed", error);
  if (error instanceof UnreadableCertificateError) {
    return Response.json({ error: "We found no insurance policy in this document. Is it a certificate of insurance?" }, { status: 422 });
  }
  return Response.json({ error: "The reading service is unavailable. Try again shortly." }, { status: 502 });
}
