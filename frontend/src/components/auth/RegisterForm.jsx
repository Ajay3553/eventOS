import { GoogleLogin, GoogleOAuthProvider } from '@react-oauth/google';
import { useFormik } from 'formik';
import { useState } from 'react';
import { Link } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, ArrowRight, Building2, Loader2, Lock, Mail, User } from 'lucide-react';
import * as Yup from 'yup';
import { useAuth } from '../../context';

const RegisterForm = ({ onSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { register, googleLogin } = useAuth();
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  const registerSchema = Yup.object().shape({
    firstName: Yup.string()
      .required('First name is required')
      .min(2, 'First name must be at least 2 characters'),
    lastName: Yup.string()
      .required('Last name is required')
      .min(2, 'Last name must be at least 2 characters'),
    email: Yup.string()
      .email('Invalid email address')
      .required('Email is required'),
    password: Yup.string()
      .required('Password is required')
      .min(8, 'Password must be at least 8 characters')
      .matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        'Must include uppercase, lowercase, number, and special character'
      ),
    confirmPassword: Yup.string()
      .required('Please confirm your password')
      .oneOf([Yup.ref('password')], 'Passwords must match'),
    organization: Yup.string().trim(),
    acceptTerms: Yup.boolean().oneOf([true], 'You must accept the terms and conditions'),
  });

  const formik = useFormik({
    initialValues: {
      firstName: '',
      lastName: '',
      email: '',
      password: '',
      confirmPassword: '',
      organization: '',
      acceptTerms: false,
    },
    validationSchema: registerSchema,
    onSubmit: async (values) => {
      setIsLoading(true);
      setError(null);
      try {
        const { confirmPassword: _confirmPassword, acceptTerms: _acceptTerms, ...registrationData } = values;
        await register(registrationData);
        if (onSuccess) onSuccess();
      } catch (err) {
        setError(err.message || 'Failed to register. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
  });

  const handleGoogleSuccess = async (credentialResponse) => {
    setIsLoading(true);
    setError(null);
    try {
      const idToken = credentialResponse.credential;
      const response = await googleLogin(idToken);
      if (response.success && onSuccess) {
        onSuccess();
      }
    } catch (err) {
      setError(err.message || 'Google signup failed');
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-xl border bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 transition ${
      formik.touched[field] && formik.errors[field]
        ? 'border-rose-400 focus:ring-rose-100'
        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
    }`;

  return (
    <div className="w-full">
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
            role="alert"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={formik.handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="firstName" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              First Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="firstName"
                type="text"
                name="firstName"
                placeholder="Alex"
                className={`${inputClass('firstName')} pl-9`}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.firstName}
                disabled={isLoading}
              />
            </div>
            {formik.touched.firstName && formik.errors.firstName && (
              <p className="text-rose-600 text-xs mt-1">{formik.errors.firstName}</p>
            )}
          </div>

          <div>
            <label htmlFor="lastName" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Last Name *
            </label>
            <input
              id="lastName"
              type="text"
              name="lastName"
              placeholder="Morgan"
              className={inputClass('lastName')}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.lastName}
              disabled={isLoading}
            />
            {formik.touched.lastName && formik.errors.lastName && (
              <p className="text-rose-600 text-xs mt-1">{formik.errors.lastName}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Email Address *
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="email"
              type="email"
              name="email"
              placeholder="you@example.com"
              className={`${inputClass('email')} pl-9`}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.email}
              disabled={isLoading}
            />
          </div>
          {formik.touched.email && formik.errors.email && (
            <p className="text-rose-600 text-xs mt-1">{formik.errors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="organization" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Organization / Community <span className="text-slate-400 font-normal normal-case">(optional)</span>
          </label>
          <div className="relative">
            <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="organization"
              type="text"
              name="organization"
              placeholder="Company, team, or independent"
              className={`${inputClass('organization')} pl-9`}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.organization}
              disabled={isLoading}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Password *
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="password"
                type="password"
                name="password"
                placeholder="Min 8 chars"
                className={`${inputClass('password')} pl-9`}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                value={formik.values.password}
                disabled={isLoading}
              />
            </div>
            {formik.touched.password && formik.errors.password && (
              <p className="text-rose-600 text-xs mt-1">{formik.errors.password}</p>
            )}
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Confirm *
            </label>
            <input
              id="confirmPassword"
              type="password"
              name="confirmPassword"
              placeholder="Repeat password"
              className={inputClass('confirmPassword')}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              value={formik.values.confirmPassword}
              disabled={isLoading}
            />
            {formik.touched.confirmPassword && formik.errors.confirmPassword && (
              <p className="text-rose-600 text-xs mt-1">{formik.errors.confirmPassword}</p>
            )}
          </div>
        </div>

        <div>
          <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
            <input
              id="acceptTerms"
              type="checkbox"
              name="acceptTerms"
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              checked={formik.values.acceptTerms}
              disabled={isLoading}
            />
            <span>
              I accept the <span className="font-medium text-indigo-600">Terms of Service</span> and{' '}
              <span className="font-medium text-indigo-600">Privacy Policy</span>.
            </span>
          </label>
          {formik.touched.acceptTerms && formik.errors.acceptTerms && (
            <p className="text-rose-600 text-xs mt-1">{formik.errors.acceptTerms}</p>
          )}
        </div>

        <motion.button
          type="submit"
          whileHover={isLoading ? {} : { scale: 1.01 }}
          whileTap={isLoading ? {} : { scale: 0.985 }}
          disabled={isLoading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-60 transition"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              Create account
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </motion.button>
      </form>

      {clientId && (
        <div className="mt-5">
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-200" />
            <span className="flex-shrink mx-3 text-xs text-slate-400 uppercase tracking-wider">Or continue with</span>
            <div className="flex-grow border-t border-slate-200" />
          </div>
          <div className="flex justify-center mt-3">
            <GoogleOAuthProvider clientId={clientId}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Google signup failed')}
              />
            </GoogleOAuthProvider>
          </div>
        </div>
      )}

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-700">
          Sign in
        </Link>
      </p>
    </div>
  );
};

export default RegisterForm;
