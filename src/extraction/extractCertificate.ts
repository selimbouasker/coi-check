import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { type Certificate, certificateSchema } from "@/certificate/schema";
import { EXTRACTION_PROMPT } from "./prompt";

const MODEL = "claude-opus-5-6";

/** Thrown when the model answers but the answer cannot be used. */
export class UnreadableCertificateError extends Error {}

/**
 * Reads the pages of a certificate.
 *
 * The model gets images, never the PDF: hidden text, such as white text on white, cannot reach it.
 * It has no tools and can only fill in the schema, so an instruction on the page cannot run anything.
 */
export async function extractCertificate(pages: Uint8Array[]): Promise<Certificate> {
  const response = await new Anthropic().beta.messages.parse({
    model: MODEL,
    max_tokens: 16_000,
    // If a safety filter declines the document by mistake, the API retries on another model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(certificateSchema) },
    messages: [
      { role: "user", content: [...pages.map(toImageBlock), { type: "text", text: EXTRACTION_PROMPT }] },
    ],
  });

  if (response.stop_reason !== "end_turn" || !response.parsed_output) {
    throw new UnreadableCertificateError(`No usable answer: ${response.stop_reason}`);
  }
  if (!hasPolicy(response.parsed_output)) {
    throw new UnreadableCertificateError("No insurance policy in the document");
  }
  return response.parsed_output;
}

function toImageBlock(page: Uint8Array): Anthropic.Beta.BetaImageBlockParam {
  const data = Buffer.from(page).toString("base64");
  return { type: "image", source: { type: "base64", media_type: "image/jpeg", data } };
}

function hasPolicy(certificate: Certificate): boolean {
  return Boolean(
    certificate.generalLiability ??
      certificate.autoLiability ??
      certificate.umbrella ??
      certificate.workersCompensation,
  );
}
