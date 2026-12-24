import { goalAreas } from './goalAreas.js';

const number = new Intl.NumberFormat('en-KE');

function describeProgress({ target, current, unit, milestones }) {
  if (target) return `${number.format(current)} of ${number.format(target)} ${unit}`;
  return `${milestones.filter((m) => m.done).length} of ${milestones.length} milestones`;
}

/** The bar and figures for a goal that can be measured. */
export function GoalProgress({ goal }) {
  return (
    <>
      <div className="mb-1.5 flex justify-between gap-3 text-sm">
        <span className="min-w-0 text-muted wrap-anywhere">{describeProgress(goal)}</span>
        <span className="font-semibold">{goal.progress}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={`Progress for ${goal.title}`}
        aria-valuenow={goal.progress}
        className="h-2 overflow-hidden rounded-full bg-raised"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-200 ${goalAreas[goal.area].dot}`}
          style={{ width: `${goal.progress}%` }}
        />
      </div>
    </>
  );
}
