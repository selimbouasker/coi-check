import type { Certificate } from "@/certificate/schema";
import { checkCertificate } from "@/rules/checkCertificate";
import type { Requirements } from "@/rules/requirements";

const EMPTY_CERTIFICATE: Certificate = {
  insuredName: null,
  producerName: null,
  generalLiability: null,
  autoLiability: null,
  umbrella: null,
  workersCompensation: null,
};

/** Shown while the AI reads: the list of everything the certificate will be checked for. */
export function ReadingProgress({ requirements }: { requirements: Requirements }) {
  const checks = checkCertificate(EMPTY_CERTIFICATE, requirements, "2000-01-01");

  return (
    <div className="mt-4">
      <h1 role="status" className="text-4xl tracking-[-0.035em]">
        Reading the certificate
      </h1>
      <p className="mt-1 text-muted">This takes a few seconds. We are looking for:</p>
      <ul className="mt-6 divide-y divide-line border border-line">
        {checks.map((check, index) => (
          <li
            key={check.id}
            className="flex animate-search items-center justify-between gap-4 px-4 py-3"
            style={{ animationDelay: `${index * 160}ms` }}
          >
            <span>
              <span className="font-medium">{check.label}</span>
              <span className="block text-sm text-muted">{check.coverage}</span>
            </span>
            <span aria-hidden="true" className="size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-met" />
          </li>
        ))}
      </ul>
    </div>
  );
}
