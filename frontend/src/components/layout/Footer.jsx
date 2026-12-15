import { Link } from 'react-router-dom';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-800/80 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <img src="/logo.svg" alt="EventOS" className="h-6 w-6 rounded-md" />
              <h3 className="font-display text-lg font-bold text-white">
                Event<span className="text-indigo-400">OS</span>
              </h3>
            </div>
            <p className="text-sm leading-relaxed text-slate-400">
              A modern, real-time event management platform built for conferences,
              workshops, hackathons, meetups, and live community gatherings.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Platform
            </h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/home" className="hover:text-white transition">Home</Link></li>
              <li><Link to="/events" className="hover:text-white transition">Browse Events</Link></li>
              <li><Link to="/leaderboard" className="hover:text-white transition">Leaderboard</Link></li>
              <li><Link to="/announcements" className="hover:text-white transition">Announcements</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Support
            </h4>
            <ul className="space-y-2 text-sm">
              <li>Email: support@eventos.app</li>
              <li>Global • In-person, Online &amp; Hybrid</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/80 mt-8 pt-6 text-center text-xs text-slate-500">
          <p>&copy; {currentYear} EventOS. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
