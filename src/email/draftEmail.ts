import type { Certificate } from "@/certificate/schema";
import type { Check } from "@/rules/checkCertificate";

export type Email = { subject: string; body: string };

/** Writes the request to send to the subcontractor. Returns null when nothing is needed. */
export function draftEmail(certificate: Certificate, checks: Check[]): Email | null {
  const problems = describeProblems(checks);
  const renewals = checks.filter((check) => check.status === "expiring").map(describeRenewal);
  if (problems.length === 0 && renewals.length === 0) return null;

  const paragraphs = ["Hello,", "Thank you for sending your certificate of insurance."];
  if (problems.length > 0) {
    const agent = certificate.producerName ?? "your insurance agent";
    paragraphs.push(
      `Before we can approve it, please ask ${agent} for an updated certificate that covers these points:`,
      toList(problems),
    );
  }
  if (renewals.length > 0) {
    paragraphs.push("Please send the renewal certificate for the coverage that ends soon:", toList(renewals));
  }
  paragraphs.push("Thank you,");

  return {
    subject: `Certificate of insurance: update needed${certificate.insuredName ? ` for ${certificate.insuredName}` : ""}`,
    body: paragraphs.join("\n\n"),
  };
}

function describeProblems(checks: Check[]): string[] {
  const coverages = [...new Set(checks.map((check) => check.coverage))];
  return coverages.flatMap((coverage) => {
    const ofCoverage = checks.filter((check) => check.coverage === coverage);
    if (ofCoverage.every((check) => check.status === "missing")) {
      return [`${coverage}: no policy found on the certificate.`];
    }
    return ofCoverage
      .filter((check) => check.status === "not_met" || check.status === "missing")
      .map(describeProblem);
  });
}

function describeProblem(check: Check): string {
  return `${check.coverage}, ${lowerFirst(check.label)}: ${lowerFirst(check.found)}. Required: ${lowerFirst(check.required)}.`;
}

function describeRenewal(check: Check): string {
  return `${check.coverage}: ${lowerFirst(check.found)}.`;
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

function toList(entries: string[]): string {
  return entries.map((entry) => `- ${entry}`).join("\n");
}
