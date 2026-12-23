import { Link } from 'react-router';
import { Field } from '../../components/Field.jsx';
import { AuthForm } from './AuthForm.jsx';
import { useLogin } from './queries.js';

export function LoginPage() {
  return (
    <AuthForm
      title="Welcome back"
      description="Log in to pick up where you left off."
      submitLabel="Log in"
      mutation={useLogin()}
      footer={
        <>
          New here?{' '}
          <Link to="/register" className="font-semibold text-primary underline">
            Create an account
          </Link>
        </>
      }
    >
      {(errors) => (
        <>
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            error={errors.email}
          />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            error={errors.password}
          />
        </>
      )}
    </AuthForm>
  );
}
