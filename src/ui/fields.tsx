import type { ReactNode } from "react";

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <fieldset className="mt-5 border-t border-line pt-4">
      <legend className="float-left mb-2 w-full font-medium">{title}</legend>
      <div className="clear-both space-y-2.5">{children}</div>
    </fieldset>
  );
}

type FieldProps<Value> = { label: string; value: Value; onChange: (value: Value) => void };

export function AmountField({ label, value, onChange }: FieldProps<number>) {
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

export function DateField({ label, value, onChange }: FieldProps<string>) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      {label}
      <input
        type="date"
        value={value}
        // An emptied date field sends "", which cannot be printed.
        onChange={(event) => event.target.value && onChange(event.target.value)}
        className="border border-line px-2.5 py-1.5"
      />
    </label>
  );
}

export function TextField({ label, value, maxLength, onChange }: FieldProps<string> & { maxLength: number }) {
  return (
    <label className="block text-sm">
      {label}
      <input
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full border border-line px-2.5 py-1.5"
      />
    </label>
  );
}

export function Toggle({ label, value, onChange }: FieldProps<boolean>) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-3 text-sm">
      {label}
      <input
        type="checkbox"
        checked={value}
        onChange={(event) => onChange(event.target.checked)}
        className="size-4 accent-met"
      />
    </label>
  );
}
