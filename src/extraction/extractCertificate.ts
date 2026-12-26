import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { type Certificate, certificateSchema } from "@/certificate/schema";
import { EXTRACTION_PROMPT } from "./prompt";

const MODEL = "claude-opus-5-6";

/** Caps the cost of one check. A one-page certificate uses a small part of it. */
const MAX_INPUT_TOKENS = 50_000;

/** Thrown when the document is too long to read. */
export class DocumentTooLongError extends Error {}

/** Thrown when the model answers but the answer cannot be used. */
export class UnreadableCertificateError extends Error {}

export async function extractCertificate(pdf: Uint8Array): Promise<Certificate> {
  const client = new Anthropic();
  const messages = [certificateMessage(pdf)];

  // Counting is free, so an oversized document is refused before it costs anything.
  const { input_tokens } = await client.messages.countTokens({ model: MODEL, messages });
  if (input_tokens > MAX_INPUT_TOKENS) throw new DocumentTooLongError(`${input_tokens} tokens`);

  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16_000,
    // If a safety filter declines the document by mistake, the API retries on another model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(certificateSchema) },
    messages,
  });

  if (response.stop_reason !== "end_turn" || !response.parsed_output) {
    throw new UnreadableCertificateError(`No usable answer: ${response.stop_reason}`);
  }
  if (!hasPolicy(response.parsed_output)) {
    throw new UnreadableCertificateError("No insurance policy in the document");
  }
  return response.parsed_output;
}

function certificateMessage(pdf: Uint8Array): Anthropic.MessageParam {
  const data = Buffer.from(pdf).toString("base64");
  return {
    role: "user",
    content: [
      { type: "document", source: { type: "base64", media_type: "application/pdf", data } },
      { type: "text", text: EXTRACTION_PROMPT },
    ],
  };
}

function hasPolicy(certificate: Certificate): boolean {
  return Boolean(
    certificate.generalLiability ??
      certificate.autoLiability ??
      certificate.umbrella ??
      certificate.workersCompensation,
  );
}
