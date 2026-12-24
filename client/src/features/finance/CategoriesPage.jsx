import { Archive, ArrowLeft, Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';
import { ArchivedList } from '../../components/ArchivedList.jsx';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { Field } from '../../components/Field.jsx';
import { FormDialog } from '../../components/FormDialog.jsx';
import { FormError } from '../../components/FormError.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { QueryStatus } from '../../components/QueryStatus.jsx';
import { useCategories, useSaveCategory } from './queries.js';

const groups = [
  { type: 'expense', title: 'Expenses' },
  { type: 'income', title: 'Income' },
];

/** Adds a category of the type given, or renames or archives an existing one. */
function CategoryDialog({ category, type, onClose }) {
  const archive = useSaveCategory(category);
  return (
    <FormDialog
      title={category ? 'Edit category' : `New ${type} category`}
      mutation={useSaveCategory(category)}
      readForm={(data) => ({ name: data.get('name'), ...(!category && { type }) })}
      onClose={onClose}
      extraAction={
        category && (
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
            defaultValue={category?.name}
            autoFocus
            error={errors.name}
          />
          <FormError error={archive.error} />
        </>
      )}
    </FormDialog>
  );
}

export function CategoriesPage() {
  const query = useCategories();
  const [editing, setEditing] = useState(null);

  return (
    <>
      <Link
        to="/finance/transactions"
        className="mb-2 inline-flex min-h-11 items-center gap-2 font-semibold text-primary"
      >
        <ArrowLeft aria-hidden className="size-4" />
        Transactions
      </Link>
      <PageHeader
        title="Categories"
        description="Archive the ones you do not need. Their past transactions stay."
      />
      <QueryStatus query={query}>
        {(categories) => (
          <>
            <div className="grid gap-8 md:grid-cols-2">
              {groups.map(({ type, title }) => (
                <section key={type}>
                  <h2 className="mb-3 text-lg font-semibold">{title}</h2>
                  <Card className="p-1!">
                    <ul className="divide-y divide-line">
                      {categories
                        .filter((category) => category.type === type && !category.archived)
                        .map((category) => (
                          <li key={category.id}>
                            <button
                              type="button"
                              onClick={() => setEditing({ category })}
                              className="min-h-11 w-full rounded-control px-4 py-2 text-left wrap-anywhere hover:bg-raised"
                            >
                              {category.name}
                            </button>
                          </li>
                        ))}
                    </ul>
                  </Card>
                  <Button variant="quiet" className="mt-3" onClick={() => setEditing({ type })}>
                    <Plus aria-hidden className="size-4" />
                    Add {type} category
                  </Button>
                </section>
              ))}
            </div>
            <ArchivedList
              records={categories.filter((category) => category.archived)}
              useSave={useSaveCategory}
            />
          </>
        )}
      </QueryStatus>
      {editing && <CategoryDialog {...editing} onClose={() => setEditing(null)} />}
    </>
  );
}
