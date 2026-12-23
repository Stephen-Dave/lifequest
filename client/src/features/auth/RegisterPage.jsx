import { Link } from 'react-router';
import { Field } from '../../components/Field.jsx';
import { AuthForm } from './AuthForm.jsx';
import { useRegister } from './queries.js';

export function RegisterPage() {
  return (
    <AuthForm
      title="Create your account"
      description="A calm place for your time, money, skills and wellbeing."
      submitLabel="Create account"
      mutation={useRegister()}
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-primary underline">
            Log in
          </Link>
        </>
      }
    >
      {(errors) => (
        <>
          <Field label="Name" name="name" autoComplete="name" error={errors.name} />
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
            autoComplete="new-password"
            hint="At least 10 characters. A short phrase works well."
            error={errors.password}
          />
        </>
      )}
    </AuthForm>
  );
}
