import { ForgotPasswordForm } from '../components/auth';
import AuthShell from '../components/auth/AuthShell';

const ForgotPasswordPage = () => {
  return (
    <AuthShell
      title="Reset your password"
      subtitle="Enter your email address and we will send you a reset link."
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
};

export default ForgotPasswordPage;
