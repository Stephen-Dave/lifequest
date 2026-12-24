import { Archive, Plus } from 'lucide-react';
import { useState } from 'react';
import { ArchivedList } from '../../components/ArchivedList.jsx';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { FormError } from '../../components/FormError.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { useCustomTypes, useSaveCustomType } from '../../lib/customTypes.js';
import { builtInNames as entertainmentNames } from '../entertainment/kinds.js';
import { useCategories, useSaveCategory } from '../finance/queries.js';
import { builtInNames as learningNames } from '../learning/kinds.js';

// `field` and `value` say which records are in a group, and are sent with a new one.
const financeGroups = [
  { field: 'type', value: 'expense', title: 'Expenses', noun: 'expense category' },
  { field: 'type', value: 'income', title: 'Income', noun: 'income category' },
];
const typeGroups = [
  {
    field: 'area',
    value: 'learning',
    title: 'Learning',
    noun: 'learning type',
    builtIn: learningNames,
  },
  {
    field: 'area',
    value: 'entertainment',
    title: 'Entertainment',
    noun: 'entertainment type',
    builtIn: entertainmentNames,
  },
];

/** Adds a record to a group, or renames or archives an existing one. */
function NameDialog({ group, record, useSave, onClose }) {
  const archive = useSave(record);
  return (
    <FormDialog
      title={record ? `Edit ${group.noun}` : `New ${group.noun}`}
      mutation={useSave(record)}
      readForm={(data) => ({
        name: data.get('name'),
        ...(!record && { [group.field]: group.value }),
      })}
      onClose={onClose}
      extraAction={
        record && (
          <Button
            variant="quiet"
            disabled={archive.isPending}
            onClick={() => archive.mutate({ archived: true }, { onSuccess: onClose })}
          >
            <Archive aria-hidden className="size-4" />
            Archive
          </Button>
        )
      }
    >
      {(errors) => (
        <>
          <Field
            label="Name"
            name="name"
            defaultValue={record?.name}
            autoFocus
            error={errors.name}
          />
          <FormError error={archive.error} />
        </>
      )}
    </FormDialog>
  );
}

function Group({ group, records, onEdit, onAdd }) {
  return (
    <section>
      <h3 className="mb-3 font-semibold">{group.title}</h3>
      {group.builtIn && (
        <p className="mb-3 text-sm text-muted">Already there: {group.builtIn.join(', ')}.</p>
      )}
      {records.length > 0 && (
        <Card className="mb-3 p-1!">
          <ul className="divide-y divide-line">
            {records.map((record) => (
              <li key={record.id}>
                <button
                  type="button"
                  onClick={() => onEdit(record)}
                  className="min-h-11 w-full rounded-control px-4 py-2 text-left wrap-anywhere hover:bg-raised"
                >
                  {record.name}
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Button variant="quiet" onClick={onAdd}>
        <Plus aria-hidden className="size-4" />
        Add {group.noun}
      </Button>
    </section>
  );
}

/** Groups that share a list of records and a saving hook. */
function Groups({ title, description, groups, query, useSave }) {
  const [editing, setEditing] = useState(null);
  return (
    <section>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="mb-5 text-sm text-muted">{description}</p>
      <QueryStatus query={query}>
        {(records) => (
          <>
            <div className="grid gap-8 md:grid-cols-2">
              {groups.map((group) => (
                <Group
                  key={group.value}
                  group={group}
                  records={records.filter(
                    (record) => record[group.field] === group.value && !record.archived,
                  )}
                  onEdit={(record) => setEditing({ group, record })}
                  onAdd={() => setEditing({ group })}
                />
              ))}
            </div>
            <ArchivedList records={records.filter(({ archived }) => archived)} useSave={useSave} />
          </>
        )}
      </QueryStatus>
      {editing && <NameDialog {...editing} useSave={useSave} onClose={() => setEditing(null)} />}
    </section>
  );
}

export function CategoriesPage() {
  return (
    <>
      <PageHeader
        title="Categories"
        description="Add what is missing, and archive what you do not need. Past records stay."
      />
      <div className="space-y-12">
        <Groups
          title="Your own types"
          description="Choose them when you add something to Learning or Entertainment."
          groups={typeGroups}
          query={useCustomTypes()}
          useSave={useSaveCustomType}
        />
        <Groups
          title="Finance categories"
          description="For your transactions and budgets."
          groups={financeGroups}
          query={useCategories()}
          useSave={useSaveCategory}
        />
      </div>
    </>
  );
}
