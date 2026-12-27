import Anthropic from "@anthropic-ai/sdk";
import { UnreadableCertificateError } from "@/extraction/extractCertificate";
import { InvalidUploadError } from "@/extraction/readPageImages";

/** Turns an error into an answer the caller can read. */
export function errorResponse(error: unknown): Response {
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
