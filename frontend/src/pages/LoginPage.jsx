import { useNavigate } from 'react-router-dom';
import { LoginForm } from '../components/auth';
import AuthShell from '../components/auth/AuthShell';

const LoginPage = () => {
  const navigate = useNavigate();

  const handleLoginSuccess = () => {
    navigate('/home');
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to your EventOS account to manage or join events."
    >
      <LoginForm onSuccess={handleLoginSuccess} />
    </AuthShell>
  );
};

export default LoginPage;
