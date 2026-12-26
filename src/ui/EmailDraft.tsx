import { useState } from "react";
import type { Email } from "@/email/draftEmail";

export function EmailDraft({ email }: { email: Email | null }) {
  const [copied, setCopied] = useState<Email | null>(null);
  if (!email) return null;

  async function copy(content: Email) {
    await navigator.clipboard.writeText(`${content.subject}\n\n${content.body}`);
    setCopied(content);
  }

  return (
    <section className="mt-8 border border-line p-5">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl tracking-[-0.03em]">Email for the subcontractor</h2>
        <button
          type="button"
          onClick={() => copy(email)}
          className="shrink-0 cursor-pointer bg-green px-4 py-2 text-sm font-medium text-ink"
        >
          {copied?.body === email.body ? "Copied" : "Copy email"}
        </button>
      </div>
      <p className="mt-4 font-medium">{email.subject}</p>
      <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted">{email.body}</p>
    </section>
  );
}
