import { ArrowDown, ArrowUp, ChartLine } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { Card } from '../../components/Card.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { PeriodNav } from '../../components/PeriodNav.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { WeekBars } from '../../components/WeekBars.jsx';
import {
  describeDay,
  formatDay,
  formatMonth,
  plusDays,
  shiftMonth,
  useToday,
} from '../../lib/dates.js';
import { formatMinutes, formatShort } from '../../lib/minutes.js';
import { formatKsh } from '../../lib/money.js';
import { describeInsight } from './describeInsight.js';
import { useReport } from './queries.js';

const periods = {
  day: { label: 'Day', before: 'the day before', step: plusDays },
  week: {
    label: 'Week',
    before: 'the week before',
    step: (date, count) => plusDays(date, count * 7),
  },
  month: {
    label: 'Month',
    before: 'the month before',
    step: (date, count) => `${shiftMonth(date.slice(0, 7), count)}-01`,
  },
};

function titleOf({ period, from, end, isPartial }, today) {
  if (period === 'day') return describeDay(from, today);
  if (isPartial || end === today) return period === 'week' ? 'This week' : 'This month';
  if (period === 'month') return formatMonth(from.slice(0, 7));
  return `${formatDay(from, 'd MMM')} to ${formatDay(end, 'd MMM yyyy')}`;
}

function PeriodChoice({ period, onChange }) {
  return (
    <div role="group" aria-label="Report for a" className="flex rounded-control bg-raised p-1">
      {Object.entries(periods).map(([value, { label }]) => (
        <button
          key={value}
          type="button"
          aria-pressed={period === value}
          onClick={() => onChange(value)}
          className="min-h-10 rounded-md px-4 text-sm font-semibold text-muted transition-colors hover:text-ink aria-pressed:bg-surface aria-pressed:text-ink"
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** How a figure moved. The colour stays neutral, since more is not always better. */
function Change({ now, before, format }) {
  if (now === null || before === null) return null;
  const change = Math.round((now - before) * 10) / 10;
  if (change === 0) return <span className="text-sm text-muted">Same as before</span>;
  const Icon = change > 0 ? ArrowUp : ArrowDown;
  return (
    <span className="inline-flex items-center gap-1 text-sm text-muted">
      <Icon aria-hidden className="size-3.5" />
      {`${format(Math.abs(change))} ${change > 0 ? 'more' : 'less'}`}
    </span>
  );
}

const wholeMinutes = (value) => formatMinutes(Math.round(value));

function Figure({ label, field, report, format = String, formatChange = format, isMain }) {
  const [now, before] = [report.now[field], report.before[field]];
  return (
    <div className={isMain ? 'col-span-2' : ''}>
      <dt className="text-sm text-muted">{label}</dt>
      <dd>
        <span
          className={`block font-semibold wrap-anywhere ${isMain ? 'font-display text-[1.75rem] leading-tight' : 'text-lg'}`}
        >
          {now === null ? '–' : format(now)}
        </span>
        <Change now={now} before={before} format={formatChange} />
      </dd>
    </div>
  );
}

/** One area of the report. `bars` draws a figure for each day of a week or month. */
function Section({ title, dot, report, bars, children }) {
  const { period, days, from, end } = report;
  const values = bars && days.map((day) => day[bars.field] ?? 0);
  const most = bars?.most ?? Math.max(...(values ?? []), 1);
  // Days still to come keep their place, empty.
  const length = Math.round((Date.parse(end) - Date.parse(from)) / 86_400_000) + 1;
  const hasBars = period !== 'day' && values?.some((value) => value > 0);
  return (
    <Card className="flex min-w-0 flex-col">
      <h3 className="mb-4 flex items-center gap-2.5 font-display text-lg font-semibold">
        <span aria-hidden className={`size-3 rounded-full ${dot}`} />
        {title}
      </h3>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-4">{children}</dl>
      {hasBars && (
        <div className="mt-auto pt-6">
          <p className="mb-1 text-sm text-muted">{bars.label}</p>
          <WeekBars
            isCompact={period === 'month'}
            barClass={dot}
            days={Array.from({ length }, (_, i) => {
              const value = values[i] ?? 0;
              return {
                date: plusDays(from, i),
                figure: value > 0 && (bars.short ?? bars.format)(value),
                summary: value > 0 ? bars.format(value) : 'nothing recorded',
                share: value / most,
              };
            })}
          />
        </div>
      )}
    </Card>
  );
}

const compact = new Intl.NumberFormat('en-KE', { notation: 'compact', maximumFractionDigits: 1 });

function Insights({ insights }) {
  if (insights.length === 0) return null;
  return (
    <section className="mb-6">
      <Card>
        <h3 className="mb-4 font-display text-lg font-semibold">Worth noticing</h3>
        <ul className="grid gap-5 md:grid-cols-2">
          {insights.map((insight) => {
            const { icon: Icon, title, detail } = describeInsight(insight);
            return (
              <li key={insight.kind} className="flex gap-3">
                <Icon aria-hidden className="mt-0.5 size-5 shrink-0 text-area-core" />
                <div className="min-w-0">
                  <p className="font-semibold">{title}</p>
                  <p className="text-sm text-muted">{detail}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Card>
    </section>
  );
}

function Report({ report }) {
  const { period, isPartial, goals } = report;
  const isDay = period === 'day';
  return (
    <>
      <p className="mb-5 text-center text-sm text-muted">
        Compared with {isPartial ? 'the same days of ' : ''}
        {periods[period].before}
      </p>
      <Insights insights={report.insights} />
      <div className="grid gap-6 md:grid-cols-2">
        <Section
          title="Getting things done"
          dot="bg-area-tasks"
          report={report}
          bars={{ field: 'tasksDone', label: 'Tasks finished each day', format: String }}
        >
          <Figure isMain label="Tasks finished" field="tasksDone" report={report} />
          <Figure
            label="Planned habits done"
            field="habitShare"
            report={report}
            format={(share) => `${share}%`}
            formatChange={(points) => `${points} ${points === 1 ? 'point' : 'points'}`}
          />
          <div>
            <dt className="text-sm text-muted">Goals reached so far</dt>
            <dd className="text-lg font-semibold">
              {goals.total ? `${goals.done} of ${goals.total}` : '–'}
            </dd>
          </div>
        </Section>
        <Section
          title="Wellbeing"
          dot="bg-area-lifestyle"
          report={report}
          bars={{ field: 'mood', label: 'Mood each day', format: String, most: 5 }}
        >
          <Figure
            isMain
            label={isDay ? 'Sleep' : 'Sleep a night'}
            field="sleepMinutes"
            report={report}
            format={wholeMinutes}
          />
          <Figure label="Mood, out of 5" field="mood" report={report} />
          <Figure label="Energy, out of 5" field="energy" report={report} />
          <Figure label="Exercise" field="exerciseMinutes" report={report} format={wholeMinutes} />
          <Figure
            label={isDay ? 'Screen time' : 'Screen time a day'}
            field="screenMinutes"
            report={report}
            format={wholeMinutes}
          />
        </Section>
        <Section
          title="Learning and fun"
          dot="bg-area-learning"
          report={report}
          bars={{
            field: 'learningMinutes',
            label: 'Learning each day',
            format: formatMinutes,
            short: formatShort,
          }}
        >
          <Figure
            isMain
            label="Time learning"
            field="learningMinutes"
            report={report}
            format={wholeMinutes}
          />
          <Figure
            label="Recreation"
            field="recreationMinutes"
            report={report}
            format={wholeMinutes}
          />
          <Figure label="Movies, shows and more finished" field="finished" report={report} />
        </Section>
        <Section
          title="Money"
          dot="bg-area-finance"
          report={report}
          bars={{
            field: 'expenses',
            label: 'Spent each day',
            format: formatKsh,
            // Only the labels above the bars are rounded to shillings.
            short: (cents) => compact.format(cents / 100),
          }}
        >
          <Figure isMain label="Money out" field="expenses" report={report} format={formatKsh} />
          <Figure label="Money in" field="income" report={report} format={formatKsh} />
          <Figure label="Set aside" field="saved" report={report} format={formatKsh} />
        </Section>
      </div>
    </>
  );
}

export function ReportPage() {
  const today = useToday();
  const [params, setParams] = useSearchParams();
  const asked = params.get('period');
  const period = Object.hasOwn(periods, asked ?? '') ? asked : 'week';
  const askedDate = params.get('date') ?? '';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(askedDate) && askedDate < today ? askedDate : today;
  const query = useReport(period, date, today);

  const go = (nextPeriod, nextDate) =>
    setParams({
      ...(nextPeriod !== 'week' && { period: nextPeriod }),
      ...(nextDate < today && { date: nextDate }),
    });
  const move = (count) => go(period, periods[period].step(date, count));

  return (
    <>
      <PageHeader
        title="Analytics"
        description="A short look back, drawn from what you record."
        action={<PeriodChoice period={period} onChange={(next) => go(next, date)} />}
      />
      <QueryStatus query={query}>
        {(report) => (
          <>
            <PeriodNav
              unit={period}
              title={titleOf(report, today)}
              onPrevious={() => move(-1)}
              onNext={report.end < today ? () => move(1) : undefined}
            />
            {report.hasRecords ? (
              <Report report={report} />
            ) : (
              <EmptyState
                icon={ChartLine}
                areaClass="text-area-core"
                title="Nothing recorded here yet"
              >
                Tasks, habits, learning, money and check-ins from this {period} will be summed up
                here.
              </EmptyState>
            )}
          </>
        )}
      </QueryStatus>
    </>
  );
}
