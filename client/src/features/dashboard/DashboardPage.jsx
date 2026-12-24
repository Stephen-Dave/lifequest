import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { CheckCircle } from '../../components/CheckCircle.jsx';
import { FormError } from '../../components/FormError.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { WeekBars } from '../../components/WeekBars.jsx';
import { api } from '../../lib/api.js';
import { formatDay, useToday } from '../../lib/dates.js';
import { formatMinutes } from '../../lib/minutes.js';
import { formatKsh } from '../../lib/money.js';
import { useUser } from '../auth/queries.js';
import { PartsProgress } from '../entertainment/PartsProgress.jsx';
import { TransactionDialog } from '../finance/TransactionDialog.jsx';
import { ItemProgress } from '../learning/ItemProgress.jsx';
import { SessionDialog } from '../learning/SessionDialog.jsx';
import { showsProgress } from '../learning/kinds.js';
import { MoodMessage } from '../lifestyle/MoodMessage.jsx';
import { useSaveDay } from '../lifestyle/queries.js';
import { ScalePicker } from '../lifestyle/ScalePicker.jsx';
import { GoalDialog } from '../tasks/GoalDialog.jsx';
import { GoalProgress } from '../tasks/GoalProgress.jsx';
import { HabitDialog } from '../tasks/HabitDialog.jsx';
import { describeSchedule, Streak } from '../tasks/HabitRow.jsx';
import { useLogHabit } from '../tasks/queries.js';
import { TaskDialog } from '../tasks/TaskDialog.jsx';
import { TaskRow } from '../tasks/TaskRow.jsx';
import { ProgressRing } from './ProgressRing.jsx';

const GOALS_SHOWN = 4;
const LEARNING_SHOWN = 3;
const ENTERTAINMENT_SHOWN = 3;

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  return hour < 17 ? 'Good afternoon' : 'Good evening';
}

/** A titled card. `to` links to the page with the full list. */
function Section({ title, to, children }) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">{title}</h2>
        {to && (
          <Link
            to={to}
            aria-label={`See all: ${title}`}
            className="-my-2 inline-flex min-h-11 items-center px-1 text-sm font-semibold text-primary"
          >
            See all
          </Link>
        )}
      </div>
      <Card className="px-3! py-2!">{children}</Card>
    </section>
  );
}

function EmptyNote({ children, actionLabel, onAction }) {
  return (
    <div className="space-y-3 px-2 py-4 text-muted">
      <p>{children}</p>
      {onAction && (
        <Button variant="quiet" className="text-ink" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

function HabitToday({ habit, today }) {
  const log = useLogHabit(habit);
  const isDone = habit.recentDates.includes(today);
  return (
    <li className="flex items-start gap-1 py-1.5">
      <CheckCircle
        label={`${habit.name}, today`}
        checked={log.isPending ? log.variables.done : isDone}
        disabled={log.isPending}
        onChange={(done) => log.mutate({ date: today, done })}
      />
      <div className="min-w-0 flex-1 px-2 py-1.5">
        <p className="wrap-anywhere">{habit.name}</p>
        <p className="mt-0.5 flex flex-wrap gap-x-4 text-sm text-muted">
          {habit.routine && <span>{habit.routine}</span>}
          {habit.frequency !== 'daily' && <span>{describeSchedule(habit)}</span>}
          <Streak habit={habit} />
        </p>
        <FormError error={log.error} />
      </div>
    </li>
  );
}

function LearningCard({ learning, onLog }) {
  const navigate = useNavigate();
  const { active, weekMinutes } = learning;
  if (active.length === 0 && weekMinutes === 0) {
    return (
      <EmptyNote actionLabel="Open Learning" onAction={() => navigate('/learning')}>
        Nothing in progress. Pick a book, a course or a skill.
      </EmptyNote>
    );
  }
  return (
    <div className="space-y-5 px-2 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p>
          <span className="block font-display text-xl leading-tight font-semibold">
            {formatMinutes(weekMinutes)}
          </span>
          <span className="text-sm text-muted">this week</span>
        </p>
        <Button variant="quiet" onClick={onLog}>
          Log time
        </Button>
      </div>
      {active.length > 0 && (
        <ul className="space-y-4">
          {active.slice(0, LEARNING_SHOWN).map((item) => (
            <li key={item.id}>
              <Link
                to={`/learning/items/${item.id}`}
                className="font-semibold wrap-anywhere hover:underline"
              >
                {item.title}
              </Link>
              {showsProgress(item) ? (
                <ItemProgress item={item} />
              ) : (
                <p className="text-sm text-muted">{formatMinutes(item.totalMinutes)} so far</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Mood and energy save as soon as they are tapped. The rest is on the Lifestyle page. */
function CheckInCard({ checkIn }) {
  const save = useSaveDay(checkIn.date);
  const shown = save.isPending ? { ...checkIn, ...save.variables } : checkIn;
  return (
    <div className="space-y-4 px-2 py-3">
      {['mood', 'energy'].map((scale) => (
        <div key={scale} className="space-y-2">
          <ScalePicker
            scale={scale}
            value={shown[scale]}
            disabled={save.isPending}
            onChange={(value) => save.mutate({ [scale]: value })}
          />
          {scale === 'mood' && <MoodMessage mood={shown.mood} date={checkIn.date} />}
        </div>
      ))}
      <FormError error={save.error} />
    </div>
  );
}

function EntertainmentCard({ entertainment }) {
  const navigate = useNavigate();
  const { active, plannedCount } = entertainment;
  if (active.length === 0) {
    return (
      <EmptyNote actionLabel="Open Entertainment" onAction={() => navigate('/entertainment')}>
        {plannedCount > 0
          ? `Nothing on the go. ${plannedCount} on your list to choose from.`
          : 'Nothing on the go. Add something to look forward to.'}
      </EmptyNote>
    );
  }
  return (
    <ul className="space-y-4 px-2 py-3">
      {active.slice(0, ENTERTAINMENT_SHOWN).map((item) => (
        <li key={item.id}>
          <Link
            to={`/entertainment/items/${item.id}`}
            className="font-semibold wrap-anywhere hover:underline"
          >
            {item.title}
          </Link>
          <PartsProgress item={item} />
        </li>
      ))}
    </ul>
  );
}

function FinanceCard({ finance, onAdd }) {
  if (!finance.hasRecords && finance.startingBalance === 0) {
    return (
      <EmptyNote actionLabel="Add a transaction" onAction={onAdd}>
        Keep your own record of money in and out.
      </EmptyNote>
    );
  }
  return (
    <div className="px-2 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0">
          <span className="block font-display text-xl leading-tight font-semibold wrap-anywhere">
            {formatKsh(finance.balance)}
          </span>
          <span className="text-sm text-muted">available, based on your records</span>
        </p>
        <Button variant="quiet" onClick={onAdd}>
          Add transaction
        </Button>
      </div>
      <dl className="mt-4 space-y-1 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">In this month</dt>
          <dd className="font-semibold">{formatKsh(finance.income)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Out this month</dt>
          <dd className="font-semibold">{formatKsh(finance.expenses)}</dd>
        </div>
      </dl>
    </div>
  );
}

/** Planned habits done on each day, ready to draw. */
const toHabitBars = (week) =>
  week.map(({ date, planned, done }) => ({
    date,
    figure: planned > 0 && `${done}/${planned}`,
    summary: planned ? `${done} of ${planned} habits done` : 'no habits planned',
    share: planned ? done / planned : 0,
  }));

function Day({ data, today }) {
  // What is open in a dialog: { task }, or { add: 'task' | 'habit' | 'goal' | 'session' | 'transaction' }.
  const [open, setOpen] = useState({});
  const close = () => setOpen({});
  const { tasks, habits, goals, learning, finance, checkIn, entertainment } = data;

  const goalTitles = new Map(goals.map((goal) => [goal.id, goal.title]));
  const renderTask = (task) => (
    <TaskRow
      key={task.id}
      task={task}
      today={today}
      goalTitle={goalTitles.get(task.goalId)}
      onEdit={(chosen) => setOpen({ task: chosen })}
    />
  );
  const hasPlannedWeek = habits.week.some((day) => day.planned > 0);

  return (
    <div className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:gap-8">
      <div className="min-w-0 space-y-6">
        <Section title="Tasks" to="/tasks">
          {tasks.today.length ? (
            <ul className="divide-y divide-line">{tasks.today.map(renderTask)}</ul>
          ) : (
            <EmptyNote actionLabel="Add a task" onAction={() => setOpen({ add: 'task' })}>
              Nothing is due today. Enjoy the space, or plan something.
            </EmptyNote>
          )}
        </Section>
        <Section title="Habits" to="/tasks/habits">
          {habits.today.length ? (
            <ul className="divide-y divide-line">
              {habits.today.map((habit) => (
                <HabitToday key={habit.id} habit={habit} today={today} />
              ))}
            </ul>
          ) : (
            <EmptyNote actionLabel="Add a habit" onAction={() => setOpen({ add: 'habit' })}>
              No habits are planned for today.
            </EmptyNote>
          )}
        </Section>
        <Section title="Check-in" to="/lifestyle">
          <CheckInCard checkIn={checkIn} />
        </Section>
        <Section title="Entertainment" to="/entertainment">
          <EntertainmentCard entertainment={entertainment} />
        </Section>
      </div>

      <div className="min-w-0 space-y-6">
        <Section title="Coming up">
          {tasks.upcoming.length ? (
            <ul className="divide-y divide-line">{tasks.upcoming.map(renderTask)}</ul>
          ) : (
            <EmptyNote>Nothing is due in the next seven days.</EmptyNote>
          )}
        </Section>
        <Section title="Goals" to="/tasks/goals">
          {goals.length ? (
            <ul className="space-y-5 px-2 py-3">
              {goals.slice(0, GOALS_SHOWN).map((goal) => (
                <li key={goal.id}>
                  <p className="mb-1 font-semibold wrap-anywhere">{goal.title}</p>
                  {goal.progress !== null && <GoalProgress goal={goal} />}
                </li>
              ))}
            </ul>
          ) : (
            <EmptyNote actionLabel="Add a goal" onAction={() => setOpen({ add: 'goal' })}>
              Choose something to work towards.
            </EmptyNote>
          )}
        </Section>
        <Section title="Learning" to="/learning">
          <LearningCard learning={learning} onLog={() => setOpen({ add: 'session' })} />
        </Section>
        <Section title="Finance" to="/finance">
          <FinanceCard finance={finance} onAdd={() => setOpen({ add: 'transaction' })} />
        </Section>
        {hasPlannedWeek && (
          <Section title="Habits, last seven days">
            <div className="px-2 py-3">
              <WeekBars days={toHabitBars(habits.week)} today={today} barClass="bg-area-tasks" />
            </div>
          </Section>
        )}
      </div>

      {(open.task || open.add === 'task') && (
        <TaskDialog task={open.task} today={today} onClose={close} />
      )}
      {open.add === 'habit' && <HabitDialog today={today} onClose={close} />}
      {open.add === 'goal' && <GoalDialog onClose={close} />}
      {open.add === 'transaction' && <TransactionDialog today={today} onClose={close} />}
      {open.add === 'session' && <SessionDialog today={today} onClose={close} />}
    </div>
  );
}

/** Today's tasks and habits together, or null when there are none. */
function countToday({ tasks, habits }, today) {
  const total = tasks.today.length + habits.today.length;
  const done =
    tasks.today.filter((task) => task.status === 'done').length +
    habits.today.filter((habit) => habit.recentDates.includes(today)).length;
  return total ? { done, total } : null;
}

export function DashboardPage() {
  const today = useToday();
  const { data: user } = useUser();
  const query = useQuery({
    queryKey: ['dashboard', today],
    queryFn: () => api(`/dashboard?date=${today}`),
  });
  const count = query.data && countToday(query.data, today);

  return (
    <>
      <PageHeader
        title="Today"
        heading={`${greeting()}, ${user?.name.split(' ')[0]}`}
        description={formatDay(today, 'EEEE d MMMM')}
        action={count && <ProgressRing {...count} />}
      />
      <QueryStatus query={query}>{(data) => <Day data={data} today={today} />}</QueryStatus>
    </>
  );
}
