import { useNavigate } from 'react-router-dom';
import { RegisterForm } from '../components/auth';
import AuthShell from '../components/auth/AuthShell';

const RegisterPage = () => {
  const navigate = useNavigate();

  const handleRegisterSuccess = () => {
    navigate('/login', { state: { message: 'Registration successful! Please log in.' } });
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join EventOS to discover, register for, or host events."
    >
      <RegisterForm onSuccess={handleRegisterSuccess} />
    </AuthShell>
  );
};

export default RegisterPage;
