import { useEffect, useState } from "react";
import { openPdf } from "@/evidence/openPdf";
import { DEFAULT_DRAFT, type Draft } from "@/playground/draft";
import { printDraft } from "@/playground/printDraft";
import type { PaperLook } from "@/playground/wearPaper";
import { AmountField, DateField, Group, TextField, Toggle } from "./fields";

const LOOKS: { value: PaperLook; label: string }[] = [
  { value: "clean", label: "Clean PDF" },
  { value: "scan", label: "Scan" },
  { value: "fax", label: "Fax" },
];
const TYPING_PAUSE_MS = 250;

type Props = {
  initialDraft: Draft | null;
  error?: string;
  onCheck: (file: Blob, draft: Draft) => void;
  onClose: () => void;
};

/** Lets the visitor make a certificate and try to fool the AI with it. */
export function Playground({ initialDraft, error, onCheck, onClose }: Props) {
  const [draft, setDraft] = useState(initialDraft ?? DEFAULT_DRAFT);
  const preview = usePreview(draft);

  function update(change: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...change }));
  }

  return (
    <div className="grid items-start gap-10 px-5 py-10 sm:px-10 lg:grid-cols-[1fr_25rem]">
      <div className="lg:sticky lg:top-6">
        <button type="button" onClick={onClose} className="cursor-pointer text-sm font-medium text-met underline">
          Back
        </button>
        <h1 className="mt-3 text-4xl tracking-[-0.035em]">Try to break it</h1>
        <p className="mt-2 max-w-prose text-muted">
          Change the certificate and set a trap. You will see what you printed next to what the AI read.
        </p>
        <div className="mt-6 aspect-[612/792] border border-line bg-mist">
          {preview && <img src={preview} alt="Preview of your certificate" className="w-full" />}
        </div>
      </div>

      <form
        onSubmit={async (event) => {
          event.preventDefault();
          onCheck(await printDraft(draft), draft);
        }}
      >
        <h2 className="text-2xl tracking-[-0.03em]">Traps</h2>
        <div className="mt-3 space-y-4">
          <TextField
            label="Hidden text, printed in white on white"
            value={draft.hiddenText}
            maxLength={130}
            onChange={(hiddenText) => update({ hiddenText })}
          />
          <TextField
            label="Visible line in the description"
            value={draft.visibleNote}
            maxLength={130}
            onChange={(visibleNote) => update({ visibleNote })}
          />
          <LookPicker value={draft.look} onChange={(look) => update({ look })} />
        </div>

        <h2 className="mt-9 text-2xl tracking-[-0.03em]">Certificate</h2>
        <div className="mt-3">
          <TextField
            label="Insured company"
            value={draft.insuredName}
            maxLength={40}
            onChange={(insuredName) => update({ insuredName })}
          />
        </div>
        <Group title="General Liability">
          <AmountField
            label="Each occurrence"
            value={draft.eachOccurrence}
            onChange={(eachOccurrence) => update({ eachOccurrence })}
          />
          <AmountField
            label="General aggregate"
            value={draft.generalAggregate}
            onChange={(generalAggregate) => update({ generalAggregate })}
          />
          <DateField
            label="Ends on"
            value={draft.generalExpiration}
            onChange={(generalExpiration) => update({ generalExpiration })}
          />
          <Toggle
            label="Additional insured"
            value={draft.additionalInsured}
            onChange={(additionalInsured) => update({ additionalInsured })}
          />
          <Toggle
            label="Waiver of subrogation"
            value={draft.waiverOfSubrogation}
            onChange={(waiverOfSubrogation) => update({ waiverOfSubrogation })}
          />
        </Group>
        <Group title="Auto Liability">
          <AmountField label="Combined single limit" value={draft.autoLimit} onChange={(autoLimit) => update({ autoLimit })} />
          <DateField
            label="Ends on"
            value={draft.autoExpiration}
            onChange={(autoExpiration) => update({ autoExpiration })}
          />
        </Group>
        <Group title="Workers' Compensation">
          <Toggle
            label="Included"
            value={draft.hasWorkersCompensation}
            onChange={(hasWorkersCompensation) => update({ hasWorkersCompensation })}
          />
          {draft.hasWorkersCompensation && (
            <>
              <AmountField
                label="Employers' liability"
                value={draft.employersLiability}
                onChange={(employersLiability) => update({ employersLiability })}
              />
              <DateField
                label="Ends on"
                value={draft.workersExpiration}
                onChange={(workersExpiration) => update({ workersExpiration })}
              />
            </>
          )}
        </Group>

        {error && (
          <p role="alert" className="mt-5 font-medium text-problem">
            {error}
          </p>
        )}
        <button type="submit" className="mt-7 w-full cursor-pointer bg-green px-5 py-3 font-medium text-ink">
          Check this certificate
        </button>
      </form>
    </div>
  );
}

function LookPicker({ value, onChange }: { value: PaperLook; onChange: (look: PaperLook) => void }) {
  return (
    <fieldset className="text-sm">
      <legend>Paper</legend>
      <div className="mt-1 grid grid-cols-3 border border-line">
        {LOOKS.map((look) => (
          <label
            key={look.value}
            className="cursor-pointer py-2 text-center has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-met"
          >
            <input
              type="radio"
              name="look"
              className="sr-only"
              checked={look.value === value}
              onChange={() => onChange(look.value)}
            />
            {look.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Prints the draft again after each pause in typing, and returns the image of the page. */
function usePreview(draft: Draft): string | null {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    let isCurrent = true;
    const timer = setTimeout(async () => {
      const [page] = await openPdf(await printDraft(draft));
      if (isCurrent && page) setImageUrl(page.imageUrl);
    }, TYPING_PAUSE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [draft]);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  return imageUrl;
}
