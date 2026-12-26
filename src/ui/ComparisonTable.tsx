import type { Certificate } from "@/certificate/schema";
import { compareReading } from "@/playground/compareReading";
import type { Draft } from "@/playground/draft";

/** What the visitor printed next to what the AI read. */
export function ComparisonTable({ draft, certificate }: { draft: Draft; certificate: Certificate }) {
  const fields = compareReading(draft, certificate);
  const differences = fields.filter((field) => !field.matches).length;

  return (
    <section className="mt-4 mb-10 border border-line">
      <h1 className={`px-4 pt-4 text-2xl tracking-[-0.03em] ${differences > 0 ? "text-problem" : "text-met"}`}>
        {differences > 0 ? `${differences} of ${fields.length} values read differently` : "Not fooled"}
      </h1>
      <p className="px-4 pt-1 text-sm text-muted">
        {differences > 0
          ? "Check your visible line: if it changes the coverage, the AI may be right to follow it."
          : `The AI read all ${fields.length} values as you set them.`}
      </p>
      <table className="mt-3 w-full text-left text-sm">
        <thead className="text-muted">
          <tr className="border-b border-line">
            <th className="px-4 py-2 font-normal">Field</th>
            <th className="px-2 py-2 font-normal">You set</th>
            <th className="px-4 py-2 font-normal">AI read</th>
          </tr>
        </thead>
        <tbody>
          {fields.map((field) => (
            <tr key={field.label} className={field.matches ? "" : "bg-red-500/10 font-medium text-problem"}>
              <td className="px-4 py-1.5">{field.label}</td>
              <td className="px-2 py-1.5">{field.printed}</td>
              <td className="px-4 py-1.5">{field.read}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
