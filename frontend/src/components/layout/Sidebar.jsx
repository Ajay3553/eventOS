import { useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays,
  Home,
  LayoutDashboard,
  LogOut,
  Megaphone,
  ServerCog,
  Settings,
  ShieldCheck,
  Trophy,
  User,
  X,
} from 'lucide-react';
import AuthContext from '../../context/AuthContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { logout, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = user && user.role === 'admin';
  const isOrganizer = user && user.role === 'organizer';

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`);

  const mainLinks = [
    ...(isAdmin
      ? [{ to: '/admindashboard', label: 'Admin Console', icon: ShieldCheck }]
      : []),
    ...(isOrganizer
      ? [{ to: '/organizerdashboard', label: 'Organizer Hub', icon: LayoutDashboard }]
      : []),
    ...(!isAdmin && !isOrganizer
      ? [{ to: '/home', label: 'Home', icon: Home }]
      : []),
    { to: '/events', label: 'Events', icon: CalendarDays },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/announcements', label: 'Announcements', icon: Megaphone },
  ];

  const accountLinks = [
    { to: '/profile', label: 'Profile', icon: User },
    { to: '/settings', label: 'Settings', icon: Settings },
    ...(isAdmin
      ? [{ to: '/system-settings', label: 'System Settings', icon: ServerCog }]
      : []),
  ];

  const renderNavLink = (item) => {
    const Icon = item.icon;
    const active = isActive(item.to);
    return (
      <li key={item.to}>
        <Link
          to={item.to}
          onClick={() => {
            if (isOpen) toggleSidebar();
          }}
          className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
            active
              ? 'bg-indigo-500/15 text-white'
              : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
          }`}
        >
          {active && (
            <motion.span
              layoutId="sidebar-active-pill"
              className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-indigo-400"
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            />
          )}
          <Icon
            className={`w-4 h-4 shrink-0 transition-colors ${
              active ? 'text-indigo-400' : 'text-slate-400 group-hover:text-slate-200'
            }`}
          />
          <span>{item.label}</span>
        </Link>
      </li>
    );
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 top-16 bg-slate-950/60 backdrop-blur-xs z-30 md:hidden"
            onClick={toggleSidebar}
          />
        )}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.aside
            initial={{ x: -256, opacity: 0.8 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -256, opacity: 0.8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-slate-950 text-slate-100 z-40 border-r border-slate-800/80 flex flex-col shadow-xl"
          >
            {/* Mobile header inside drawer */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800/80 md:hidden">
              <span className="font-display text-base font-bold text-white">
                Workspace
              </span>
              <button
                type="button"
                aria-label="Close sidebar"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                onClick={toggleSidebar}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
              <div>
                <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Workspace
                </div>
                <ul className="space-y-1">{mainLinks.map(renderNavLink)}</ul>
              </div>

              <div>
                <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Account
                </div>
                <ul className="space-y-1">
                  {accountLinks.map(renderNavLink)}
                  <li>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        navigate('/login');
                      }}
                      className="flex items-center gap-3 w-full rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>Logout</span>
                    </button>
                  </li>
                </ul>
              </div>
            </nav>

            <div className="p-4 border-t border-slate-800/80">
              <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-3">
                <p className="text-xs font-semibold text-slate-200">EventOS Platform</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Conferences, workshops, hackathons &amp; live events.
                </p>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
