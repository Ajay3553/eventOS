import { ResetPasswordForm } from '../components/auth';
import AuthShell from '../components/auth/AuthShell';

const ResetPasswordPage = () => {
  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Create a strong password for your EventOS account."
    >
      <ResetPasswordForm />
    </AuthShell>
  );
};

export default ResetPasswordPage;
