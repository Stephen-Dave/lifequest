import { EmptyState } from '../components/EmptyState.jsx';
import { PageHeader } from '../components/PageHeader.jsx';

/** Stands in for a module until its phase is built. */
export function AreaPlaceholder({ area }) {
  return (
    <>
      <PageHeader title={area.pageTitle ?? area.label} />
      <EmptyState icon={area.icon} areaClass={area.text} title={area.emptyTitle}>
        {area.empty}
      </EmptyState>
    </>
  );
}
