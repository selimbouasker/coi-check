import type { ReactNode } from "react";
import type { Requirements } from "@/rules/requirements";

type Props = { requirements: Requirements; onChange: (requirements: Requirements) => void };

export function RequirementsForm({ requirements, onChange }: Props) {
  function update(change: Partial<Requirements>) {
    onChange({ ...requirements, ...change });
  }

  return (
    <section>
      <h2 className="text-2xl tracking-[-0.03em]">Your requirements</h2>
      <p className="mt-1 text-sm text-muted">Common starting values. Set them to match your contract.</p>

      <Group title="General Liability">
        <AmountField
          label="Each occurrence"
          value={requirements.generalLiabilityEachOccurrence}
          onChange={(value) => update({ generalLiabilityEachOccurrence: value })}
        />
        <AmountField
          label="General aggregate"
          value={requirements.generalLiabilityAggregate}
          onChange={(value) => update({ generalLiabilityAggregate: value })}
        />
        <Toggle
          label="Names you as additional insured"
          checked={requirements.additionalInsured}
          onChange={(checked) => update({ additionalInsured: checked })}
        />
        <Toggle
          label="Waiver of subrogation"
          checked={requirements.waiverOfSubrogation}
          onChange={(checked) => update({ waiverOfSubrogation: checked })}
        />
      </Group>

      <Group title="Auto Liability">
        <AmountField
          label="Combined single limit"
          value={requirements.autoCombinedSingleLimit}
          onChange={(value) => update({ autoCombinedSingleLimit: value })}
        />
      </Group>

      <Group title="Workers' Compensation">
        <Toggle
          label="Required"
          checked={requirements.workersCompensation}
          onChange={(checked) => update({ workersCompensation: checked })}
        />
        {requirements.workersCompensation && (
          <AmountField
            label="Employers' liability"
            value={requirements.employersLiabilityEachAccident}
            onChange={(value) => update({ employersLiabilityEachAccident: value })}
          />
        )}
      </Group>

      <Group title="Umbrella">
        <Toggle
          label="Required"
          checked={requirements.umbrella}
          onChange={(checked) => update({ umbrella: checked })}
        />
        {requirements.umbrella && (
          <AmountField
            label="Each occurrence"
            value={requirements.umbrellaEachOccurrence}
            onChange={(value) => update({ umbrellaEachOccurrence: value })}
          />
        )}
      </Group>
    </section>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-5 border-t border-line pt-4">
      <legend className="float-left mb-2 w-full font-medium">{title}</legend>
      <div className="clear-both space-y-2.5">{children}</div>
    </fieldset>
  );
}

type AmountFieldProps = { label: string; value: number; onChange: (value: number) => void };

function AmountField({ label, value, onChange }: AmountFieldProps) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      {label}
      <span className="flex w-32 items-center border border-line px-2.5 py-1.5 focus-within:border-met">
        $
        <input
          inputMode="numeric"
          value={value.toLocaleString("en-US")}
          onChange={(event) => onChange(Number(event.target.value.replace(/\D/g, "").slice(0, 10)))}
          className="w-full text-right tabular-nums outline-none"
        />
      </span>
    </label>
  );
}

type ToggleProps = { label: string; checked: boolean; onChange: (checked: boolean) => void };

function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
      {label}
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-met"
      />
    </label>
  );
}
