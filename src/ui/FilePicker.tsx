import { type DragEvent, useState } from "react";
import { MAX_PAGES } from "@/certificate/limits";

const SAMPLES = [
  { name: "Electrician", detail: "Clean PDF", file: "compliant" },
  { name: "Drywall installer", detail: "Stamped scan", file: "low-limits" },
  { name: "Plumber", detail: "Old fax", file: "expired" },
];

type Props = { error?: string; onPick: (file: Blob) => void; onBuild: () => void };

export function FilePicker({ error, onPick, onBuild }: Props) {
  const [isDraggedOver, setIsDraggedOver] = useState(false);

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setIsDraggedOver(false);
    const file = event.dataTransfer.files[0];
    if (file) onPick(file);
  }

  async function pickSample(name: string) {
    const response = await fetch(`/samples/${name}.pdf`);
    onPick(await response.blob());
  }

  return (
    <div className="mt-8">
      <label
        onDragOver={(event) => {
          event.preventDefault();
          setIsDraggedOver(true);
        }}
        onDragLeave={() => setIsDraggedOver(false)}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-col items-center gap-4 border border-dashed px-6 py-12 text-center transition-colors focus-within:border-met ${
          isDraggedOver ? "border-green bg-green/10" : "border-line bg-mist hover:border-green"
        }`}
      >
        <input
          type="file"
          accept="application/pdf"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onPick(file);
          }}
        />
        <span className="bg-green px-5 py-2.5 font-medium text-ink">Choose a PDF</span>
        <span className="text-muted">or drop it here, up to {MAX_PAGES} pages</span>
      </label>

      {error && (
        <p role="alert" className="mt-4 font-medium text-problem">
          {error}
        </p>
      )}

      <h2 className="mt-10 font-medium">No certificate at hand? Try a fictional one</h2>
      <ul className="mt-4 grid grid-cols-3 gap-4">
        {SAMPLES.map((sample) => (
          <li key={sample.file}>
            <button type="button" onClick={() => pickSample(sample.file)} className="group w-full cursor-pointer text-left">
              <span className="block h-36 overflow-hidden border border-line bg-white transition-colors group-hover:border-green">
                <img src={`/samples/${sample.file}.png`} alt="" className="w-full" />
              </span>
              <span className="mt-2 block font-medium">{sample.name}</span>
              <span className="block text-sm text-muted">{sample.detail}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border border-line p-5">
        <div>
          <h2 className="font-medium">Think you can fool it?</h2>
          <p className="text-sm text-muted">Make your own certificate, hide text in it, turn it into a fax.</p>
        </div>
        <button type="button" onClick={onBuild} className="cursor-pointer bg-ink px-5 py-2.5 font-medium text-white">
          Try to break it
        </button>
      </div>
    </div>
  );
}
