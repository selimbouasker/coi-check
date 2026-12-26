import { useState } from "react";
import type { Certificate } from "@/certificate/schema";
import { openPdf, type PdfPage } from "@/evidence/openPdf";

export type CheckState =
  | { step: "choosing"; error?: string }
  | { step: "reading"; pages: PdfPage[] }
  | { step: "done"; pages: PdfPage[]; certificate: Certificate };

/** Runs one check: turns the PDF into images, sends them to be read, then keeps the answer. */
export function useCertificateCheck() {
  const [state, setState] = useState<CheckState>({ step: "choosing" });

  async function start(file: Blob) {
    try {
      const pages = await openPdf(file);
      setState({ step: "reading", pages });
      const certificate = await requestExtraction(pages);
      setState({ step: "done", pages, certificate });
    } catch (error) {
      setState({ step: "choosing", error: error instanceof Error ? error.message : "Something went wrong." });
    }
  }

  function reset() {
    setState({ step: "choosing" });
  }

  return { state, start, reset };
}

async function requestExtraction(pages: PdfPage[]): Promise<Certificate> {
  const form = new FormData();
  for (const page of pages) form.append("page", page.image, "page.jpg");
  const response = await fetch("/api/extract", { method: "POST", body: form }).catch(() => {
    throw new Error("The connection was lost. Check your network and try again.");
  });
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) {
    throw new Error(body?.error ?? "The reading service is unavailable. Try again shortly.");
  }
  return body;
}
