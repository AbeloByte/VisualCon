// The small numbered disc at the start of a step pill. It takes the pill's own text colour, so it reads on
// both the outlined and the filled pill.
export function StepNumber({ n }: { n: number }) {
  return (
    <span
      aria-hidden
      className="mr-1.5 inline-grid size-4 place-items-center rounded-full border-[1.5px] border-current text-[9px] font-bold leading-none"
    >
      {n}
    </span>
  );
}
