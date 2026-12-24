/** The first letter of a friend's name, in a circle. */
export const Initial = ({ name }) => (
  <span
    aria-hidden
    className="grid size-11 shrink-0 place-items-center rounded-full bg-area-core/15 font-display text-lg font-semibold uppercase"
  >
    {[...name][0]}
  </span>
);
