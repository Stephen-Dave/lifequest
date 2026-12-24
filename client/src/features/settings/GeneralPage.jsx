import { Monitor, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button.jsx';
import { Card } from '../../components/Card.jsx';
import { Field } from '../../components/Field.jsx';
import { FormError } from '../../components/FormError.jsx';
import { PageHeader } from '../../components/PageHeader.jsx';
import { useChangePassword, useSaveProfile, useUser } from '../auth/queries.js';
import { useTheme } from './theme.js';

const themes = [
  { value: 'system', label: 'Match device', icon: Monitor },
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
];

function Section({ title, description, children }) {
  return (
    <section>
      <Card>
        <h2 className="text-lg font-semibold">{title}</h2>
        {description && <p className="text-sm text-muted">{description}</p>}
        <div className="mt-5">{children}</div>
      </Card>
    </section>
  );
}

function ThemeChoice() {
  const [theme, chooseTheme] = useTheme();
  return (
    <fieldset className="grid grid-cols-3 gap-3">
      <legend className="sr-only">Theme</legend>
      {themes.map(({ value, label, icon: Icon }) => (
        <label
          key={value}
          className="flex cursor-pointer flex-col items-center gap-2 rounded-control border border-control-line px-2 py-4 text-center text-sm transition-colors hover:bg-raised has-checked:border-primary has-checked:bg-raised has-checked:font-semibold has-checked:inset-ring has-checked:inset-ring-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
        >
          <input
            type="radio"
            name="theme"
            value={value}
            checked={theme === value}
            onChange={() => chooseTheme(value)}
            className="sr-only"
          />
          <Icon aria-hidden className="size-6" />
          {label}
        </label>
      ))}
    </fieldset>
  );
}

/** A form that stays on the page and says when it has saved. */
function SettingsForm({ mutation, readForm, saveLabel, savedText, onSaved, children }) {
  const { error, isPending, isSuccess, mutate, reset } = mutation;
  return (
    <form
      noValidate
      onChange={() => isSuccess && reset()}
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        if (!isPending) mutate(readForm(new FormData(form)), { onSuccess: () => onSaved?.(form) });
      }}
      className="space-y-5"
    >
      {children(error?.fields ?? {})}
      <FormError error={error} />
      <div className="flex items-center gap-4">
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving…' : saveLabel}
        </Button>
        <p role="status" className="text-sm text-muted">
          {isSuccess && savedText}
        </p>
      </div>
    </form>
  );
}

function PasswordForm() {
  const [mismatch, setMismatch] = useState(false);
  const change = useChangePassword();
  // Checked here, since only the person typing can get this wrong.
  const mutation = {
    ...change,
    mutate: ({ repeat, ...passwords }, options) => {
      const isWrong = repeat !== passwords.newPassword;
      setMismatch(isWrong);
      if (!isWrong) change.mutate(passwords, options);
    },
  };
  return (
    <SettingsForm
      mutation={mutation}
      readForm={Object.fromEntries}
      saveLabel="Change password"
      savedText="Password changed"
      onSaved={(form) => form.reset()}
    >
      {(errors) => (
        <>
          <Field
            label="Current password"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            error={errors.currentPassword}
          />
          <Field
            label="New password"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            hint="At least 10 characters. A short phrase works well."
            error={errors.newPassword}
          />
          <Field
            label="New password again"
            name="repeat"
            type="password"
            autoComplete="new-password"
            error={mismatch ? 'The two new passwords are different.' : undefined}
          />
        </>
      )}
    </SettingsForm>
  );
}

export function GeneralPage() {
  const { data: user } = useUser();
  return (
    <>
      <PageHeader title="Settings" />
      <div className="space-y-6">
        <Section title="Appearance" description="Remembered on this device.">
          <ThemeChoice />
        </Section>
        <Section title="Profile" description={`Signed in as ${user?.email}`}>
          <SettingsForm
            mutation={useSaveProfile()}
            readForm={(data) => ({ name: data.get('name') })}
            saveLabel="Save name"
            savedText="Saved"
          >
            {(errors) => (
              <Field
                label="Name"
                name="name"
                autoComplete="name"
                defaultValue={user?.name}
                error={errors.name}
              />
            )}
          </SettingsForm>
        </Section>
        <Section title="Password" description="Changing it signs out your other devices.">
          <PasswordForm />
        </Section>
      </div>
    </>
  );
}
