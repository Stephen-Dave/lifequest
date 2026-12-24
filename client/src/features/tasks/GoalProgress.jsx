import { ProgressBar } from '../../components/ProgressBar.jsx';
import { goalAreas } from './goalAreas.js';

const number = new Intl.NumberFormat('en-KE');

function describeProgress({ target, current, unit, milestones }) {
  if (target) return `${number.format(current)} of ${number.format(target)} ${unit}`;
  return `${milestones.filter((m) => m.done).length} of ${milestones.length} milestones`;
}

/** The bar and figures for a goal that can be measured. */
export function GoalProgress({ goal }) {
  return (
    <ProgressBar
      label={`Progress for ${goal.title}`}
      text={describeProgress(goal)}
      value={goal.progress}
      barClass={goalAreas[goal.area].dot}
    />
  );
}
