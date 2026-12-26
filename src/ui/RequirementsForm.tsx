import type { Requirements } from "@/rules/requirements";
import { AmountField, Group, Toggle } from "./fields";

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
          value={requirements.additionalInsured}
          onChange={(value) => update({ additionalInsured: value })}
        />
        <Toggle
          label="Waiver of subrogation"
          value={requirements.waiverOfSubrogation}
          onChange={(value) => update({ waiverOfSubrogation: value })}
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
          value={requirements.workersCompensation}
          onChange={(value) => update({ workersCompensation: value })}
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
          value={requirements.umbrella}
          onChange={(value) => update({ umbrella: value })}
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
