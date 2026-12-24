import { lazy, Suspense } from 'react';
import { useSearchParams } from 'react-router';
import { Card } from '../../components/Card.jsx';
import { Field } from '../../components/Field.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { useToday } from '../../lib/dates.js';
import { metrics } from './metrics.js';
import { useTrends } from './queries.js';

// The chart library is large, so it loads only when this page is opened.
const WeeksChart = lazy(() => import('./WeeksChart.jsx'));

export function TrendsPage() {
  const query = useTrends(useToday());
  const [params, setParams] = useSearchParams();
  const asked = params.get('show');
  const field = Object.hasOwn(metrics, asked ?? '') ? asked : 'learningMinutes';
  const metric = metrics[field];

  return (
    <>
      <PageHeader title="Trends" description="The last twelve weeks, one figure at a time." />
      <Field
        as="select"
        label="Show"
        className="mb-6 max-w-xs"
        value={field}
        onChange={(event) => setParams({ show: event.target.value }, { replace: true })}
      >
        {Object.entries(metrics).map(([value, { label }]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </Field>
      <QueryStatus query={query}>
        {(weeks) => (
          <Card>
            <h2 className="mb-5 text-lg font-semibold">{metric.label}</h2>
            {weeks.some((week) => week[field]) ? (
              <Suspense fallback={<div className="h-64" />}>
                <WeeksChart weeks={weeks} field={field} metric={metric} />
              </Suspense>
            ) : (
              <p className="py-10 text-center text-muted">
                Nothing recorded in the last twelve weeks. It will build up here as you go.
              </p>
            )}
          </Card>
        )}
      </QueryStatus>
    </>
  );
}
