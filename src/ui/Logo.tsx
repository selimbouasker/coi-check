/** A page with a folded corner and a check mark. */
export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 24 28" className="h-7" aria-hidden="true">
        <path d="M0 0h16l8 8v20H0z" className="fill-green" />
        <path d="M16 0v8h8z" className="fill-met" />
        <path d="M6 17.5l4.2 4.2L18 14" fill="none" strokeWidth="2.6" className="stroke-ink" />
      </svg>
      <span className="text-[1.35rem] font-medium tracking-[-0.045em]">coicheck</span>
    </span>
  );
}
