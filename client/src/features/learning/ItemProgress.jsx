import { ProgressBar } from '../../components/ProgressBar.jsx';
import { describeProgress } from './kinds.js';

/** The bar and figures for an item where `showsProgress` is true. */
export function ItemProgress({ item }) {
  return (
    <ProgressBar
      label={`Progress for ${item.title}`}
      text={describeProgress(item)}
      value={item.progress}
      barClass="bg-area-learning"
    />
  );
}
