import { ListChecks, Plus } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { EmptyState } from '../../components/EmptyState.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { useToday } from '../../lib/dates.js';
import { useGoals, useTasks } from './queries.js';
import { TaskDialog } from './TaskDialog.jsx';
import { TaskRow } from './TaskRow.jsx';

const priorityOrder = { high: 0, normal: 1, low: 2 };

/** Splits open tasks into the groups shown, leaving out empty ones. */
function groupTasks(tasks, today) {
  const groups = [
    { title: 'Carried over', includes: (t) => t.dueDate && t.dueDate < today },
    { title: 'Today', includes: (t) => t.dueDate === today },
    { title: 'Coming up', includes: (t) => t.dueDate > today },
    { title: 'Any time', includes: (t) => !t.dueDate },
  ];
  return groups
    .map(({ title, includes }) => ({
      title,
      tasks: tasks
        .filter(includes)
        .sort(
          (a, b) =>
            (a.dueDate ?? '').localeCompare(b.dueDate ?? '') ||
            priorityOrder[a.priority] - priorityOrder[b.priority],
        ),
    }))
    .filter((group) => group.tasks.length > 0);
}

function CompletedTasks({ renderTask }) {
  const query = useTasks('done');
  return (
    <QueryStatus query={query}>
      {(tasks) =>
        tasks.length ? (
          <ul>{tasks.map(renderTask)}</ul>
        ) : (
          <p className="p-3 text-muted">Tasks you finish will be listed here.</p>
        )
      }
    </QueryStatus>
  );
}

export function TasksPage() {
  const today = useToday();
  const query = useTasks('open');
  const { data: goals = [] } = useGoals();
  const [editing, setEditing] = useState(null);
  const [showCompleted, setShowCompleted] = useState(false);

  const goalTitles = new Map(goals.map((goal) => [goal.id, goal.title]));
  const renderTask = (task) => (
    <TaskRow
      key={task.id}
      task={task}
      today={today}
      goalTitle={goalTitles.get(task.goalId)}
      onEdit={(chosen) => setEditing({ task: chosen })}
    />
  );
  const addButton = (
    <Button onClick={() => setEditing({})}>
      <Plus aria-hidden className="size-5" />
      Add task
    </Button>
  );

  return (
    <>
      <PageHeader title="Tasks" action={addButton} />
      <QueryStatus query={query}>
        {(tasks) =>
          tasks.length ? (
            <div className="space-y-6">
              {groupTasks(tasks, today).map((group) => (
                <section key={group.title}>
                  <h2 className="mb-2 text-lg font-semibold">{group.title}</h2>
                  <Card className="px-2! py-1!">
                    <ul className="divide-y divide-line">{group.tasks.map(renderTask)}</ul>
                  </Card>
                </section>
              ))}
            </div>
          ) : (
            <EmptyState icon={ListChecks} areaClass="text-area-tasks" title="Nothing waiting">
              Add something you want to get done, with a date or without one.
            </EmptyState>
          )
        }
      </QueryStatus>
      <details className="mt-8" onToggle={(event) => setShowCompleted(event.target.open)}>
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">Completed</summary>
        {showCompleted && <CompletedTasks renderTask={renderTask} />}
      </details>
      {editing && <TaskDialog {...editing} today={today} onClose={() => setEditing(null)} />}
    </>
  );
}
