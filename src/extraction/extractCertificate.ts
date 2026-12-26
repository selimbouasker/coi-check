import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { type Certificate, certificateSchema } from "@/certificate/schema";
import { EXTRACTION_PROMPT } from "./prompt";

const MODEL = "claude-opus-5-6";

/** Thrown when the model answers but the answer cannot be used. */
export class UnreadableCertificateError extends Error {}

export async function extractCertificate(pdf: Uint8Array): Promise<Certificate> {
  const client = new Anthropic();
  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16_000,
    // If a safety filter declines the document by mistake, the API retries on another model.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "low", format: betaZodOutputFormat(certificateSchema) },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "document",
            source: {
              type: "base64",
              media_type: "application/pdf",
              data: Buffer.from(pdf).toString("base64"),
            },
          },
          { type: "text", text: EXTRACTION_PROMPT },
        ],
      },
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

function hasPolicy(certificate: Certificate): boolean {
  return Boolean(
    certificate.generalLiability ??
      certificate.autoLiability ??
      certificate.umbrella ??
      certificate.workersCompensation,
  );
}
