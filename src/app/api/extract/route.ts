import Anthropic from "@anthropic-ai/sdk";
import {
  DocumentTooLongError,
  extractCertificate,
  UnreadableCertificateError,
} from "@/extraction/extractCertificate";
import { InvalidUploadError, readUpload } from "@/extraction/readUpload";

export const maxDuration = 60;

/** Receives a PDF, returns the certificate read by the AI. This app does not store the file. */
export async function POST(request: Request): Promise<Response> {
  try {
    const form = await request.formData();
    const pdf = await readUpload(form.get("file"));
    return Response.json(await extractCertificate(pdf));
  } catch (error) {
    return errorResponse(error);
  }
}

function errorResponse(error: unknown): Response {
  if (error instanceof InvalidUploadError) {
    return Response.json({ error: error.message }, { status: 400 });
  }
  if (error instanceof DocumentTooLongError) {
    return Response.json({ error: "This PDF is too long. Keep only the certificate pages." }, { status: 400 });
  }
  if (error instanceof Anthropic.BadRequestError) {
    console.error("Document refused by the API", error.message);
    return Response.json({ error: "This PDF cannot be opened. It may be damaged or password protected." }, { status: 400 });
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
