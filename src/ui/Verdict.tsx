import type { Check } from "@/rules/checkCertificate";

type Props = { insuredName: string | null; checks: Check[] };

export function Verdict({ insuredName, checks }: Props) {
  const problems = checks.filter((check) => check.status === "not_met" || check.status === "missing").length;
  const expiring = checks.filter((check) => check.status === "expiring").length;

  return (
    <div role="status" className="mt-4">
      <p className="text-muted">{insuredName ?? "Unnamed subcontractor"}</p>
      <h1 className={`text-4xl tracking-[-0.035em] ${problems > 0 ? "text-problem" : "text-met"}`}>
        {problems > 0 ? `${count(problems, "requirement")} not met` : "Meets your requirements"}
      </h1>
      <p className="mt-1 text-muted">
        {checks.length - problems} of {checks.length} checks passed
        {expiring > 0 && `, including ${count(expiring, "policy", "policies")} expiring soon`}
      </p>
    </div>
  );
}

function count(amount: number, singular: string, plural = `${singular}s`): string {
  return `${amount} ${amount === 1 ? singular : plural}`;
}
