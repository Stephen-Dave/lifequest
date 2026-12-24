import { ProgressBar } from '../../components/ProgressBar.jsx';
import { describeParts, useKinds } from './kinds.js';

/** How far through a series, or anything else in parts. Nothing for the other kinds. */
export function PartsProgress({ item }) {
  const { parts } = useKinds().kindOf(item.type);
  if (!parts || item.status !== 'active') return null;
  const text = describeParts(item, parts);
  if (item.progress === null) return <p className="text-sm text-muted">{text}</p>;
  return (
    <ProgressBar
      label={`Progress for ${item.title}`}
      text={text}
      value={item.progress}
      barClass="bg-area-entertainment"
    />
  );
}
