// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { CalendarCheck2, Globe2, Sparkles } from 'lucide-react';

const AuthShell = ({ title, subtitle, children }) => {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50">
      {/* Left Visual Panel */}
      <div className="relative hidden lg:flex lg:col-span-6 xl:col-span-7 overflow-hidden bg-slate-950">
        <img
          src="/images/auth-hero.jpg"
          alt="EventOS Stage"
          className="absolute inset-0 h-full w-full object-cover opacity-65"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-indigo-950/40" />

        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="EventOS" className="h-10 w-10 rounded-xl shadow-lg" />
            <span className="font-display text-2xl font-bold tracking-tight">
              Event<span className="text-cyan-400">OS</span>
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-lg space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-1 text-xs font-medium text-cyan-200">
              <Sparkles className="w-3.5 h-3.5" />
              All-in-One Event Platform
            </span>
            <h1 className="font-display text-4xl xl:text-5xl font-extrabold leading-tight tracking-tight">
              Host, discover, and manage unforgettable events.
            </h1>
            <p className="text-slate-300 text-base leading-relaxed">
              Built for conferences, workshops, hackathons, meetups, webinars, and
              live gatherings — in-person, online, or hybrid.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="rounded-xl bg-white/10 backdrop-blur-md border border-white/10 p-4">
                <CalendarCheck2 className="w-5 h-5 text-cyan-300 mb-2" />
                <p className="text-sm font-semibold">Seamless Registration</p>
                <p className="text-xs text-slate-300 mt-0.5">Instant RSVP &amp; capacity tracking</p>
              </div>
              <div className="rounded-xl bg-white/10 backdrop-blur-md border border-white/10 p-4">
                <Globe2 className="w-5 h-5 text-indigo-300 mb-2" />
                <p className="text-sm font-semibold">Real-Time Updates</p>
                <p className="text-xs text-slate-300 mt-0.5">Live announcements &amp; leaderboards</p>
              </div>
            </div>
          </motion.div>

          <p className="text-xs text-slate-400">
            &copy; {new Date().getFullYear()} EventOS. Designed for modern event teams.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-14">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-md mx-auto"
        >
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <img src="/logo.svg" alt="EventOS" className="h-9 w-9 rounded-xl" />
            <span className="font-display text-2xl font-bold text-slate-900">
              Event<span className="text-indigo-600">OS</span>
            </span>
          </div>

          <div className="mb-7">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              {title}
            </h2>
            {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8">
            {children}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AuthShell;
