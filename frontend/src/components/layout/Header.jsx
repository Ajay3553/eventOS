import { Link, useNavigate } from 'react-router-dom';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { LogOut, PanelLeftClose, PanelLeftOpen, Plus, Sparkles } from 'lucide-react';
import { useAuth } from '../../context';

const Header = ({ toggleSidebar, sidebarOpen }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const canCreate = user && (user.role === 'organizer' || user.role === 'admin');

  return (
    <header className="bg-white/85 backdrop-blur-md border-b border-slate-200/80 text-slate-900">
      <div className="w-full px-4 sm:px-6 h-16 flex justify-between items-center">
        {/* Left side - Mobile Menu + Brand */}
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            aria-label="Toggle workspace sidebar"
            title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
            className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
            onClick={toggleSidebar}
          >
            {sidebarOpen ? (
              <PanelLeftClose className="w-5 h-5" />
            ) : (
              <PanelLeftOpen className="w-5 h-5" />
            )}
          </motion.button>

          <Link to="/home" className="flex items-center gap-2.5 group">
            <img
              src="/logo.svg"
              alt="EventOS Logo"
              className="h-8 w-8 rounded-lg shadow-xs transition-transform duration-200 group-hover:scale-105"
            />
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-xl font-bold tracking-tight text-slate-900">
                Event<span className="text-indigo-600">OS</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-600 border border-indigo-100">
                <Sparkles className="w-2.5 h-2.5" />
                Live
              </span>
            </div>
          </Link>
        </div>

        {/* Right side - Quick Actions & User */}
        <div className="flex items-center gap-3">
          {canCreate && (
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
              <Link
                to="/events/create"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 transition"
              >
                <Plus className="w-4 h-4" />
                New Event
              </Link>
            </motion.div>
          )}

          {user ? (
            <div className="flex items-center gap-2.5">
              <Link
                to="/profile"
                className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-slate-100 px-2.5 py-1.5 transition"
              >
                {user.photo ? (
                  <img
                    src={user.photo}
                    alt="Profile"
                    className="h-7 w-7 rounded-lg object-cover"
                  />
                ) : (
                  <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-600 to-cyan-500 text-white flex items-center justify-center text-xs font-bold uppercase">
                    {user.firstName?.charAt(0) || 'U'}
                  </div>
                )}
                <div className="hidden md:flex flex-col text-left leading-tight">
                  <span className="text-xs font-semibold text-slate-800">
                    {user.firstName || 'User'}
                  </span>
                  <span className="text-[10px] font-medium capitalize text-slate-500">
                    {user.role || 'participant'}
                  </span>
                </div>
              </Link>

              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={handleLogout}
                title="Logout"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/60 transition"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden md:inline">Logout</span>
              </motion.button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 transition shadow-xs"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
