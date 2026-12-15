// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';

export const PageTransition = ({ children, className = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -6 }}
    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerContainer = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial="hidden"
    animate="visible"
    variants={{
      hidden: {},
      visible: {
        transition: {
          staggerChildren: 0.05,
          delayChildren: delay,
        },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem = ({ children, className = '' }) => (
  <motion.div
    variants={{
      hidden: { opacity: 0, y: 12 },
      visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] },
      },
    }}
    className={className}
  >
    {children}
  </motion.div>
);

export const HoverCard = ({ children, className = '' }) => (
  <motion.div
    whileHover={{ y: -3, transition: { duration: 0.18, ease: 'easeOut' } }}
    whileTap={{ scale: 0.99 }}
    className={className}
  >
    {children}
  </motion.div>
);

export const MotionButton = ({ children, className = '', onClick, type = 'button', disabled = false, ...props }) => (
  <motion.button
    type={type}
    disabled={disabled}
    onClick={onClick}
    whileHover={disabled ? {} : { scale: 1.015 }}
    whileTap={disabled ? {} : { scale: 0.975 }}
    transition={{ duration: 0.14 }}
    className={className}
    {...props}
  >
    {children}
  </motion.button>
);

export const LoadingSpinner = ({ label = 'Loading...', size = 'md' }) => {
  const dims = size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-10 w-10' : 'h-7 w-7';
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center justify-center gap-3 py-10"
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 0.85, ease: 'linear' }}
        className={`${dims} rounded-full border-2 border-slate-200 border-t-indigo-600`}
      />
      {label && <p className="text-sm font-medium text-slate-500">{label}</p>}
    </motion.div>
  );
};

export const SkeletonCard = () => (
  <motion.div
    initial={{ opacity: 0.5 }}
    animate={{ opacity: [0.5, 0.85, 0.5] }}
    transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
    className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs space-y-3"
  >
    <div className="h-36 w-full rounded-xl bg-slate-200/70" />
    <div className="h-5 w-2/3 rounded-md bg-slate-200/70" />
    <div className="h-4 w-full rounded-md bg-slate-100" />
    <div className="h-4 w-1/2 rounded-md bg-slate-100" />
  </motion.div>
);

export { AnimatePresence };
