import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { eventService } from '../services';
import EventCard from '../components/events/EventCard';
import { useAuth } from '../context/AuthContext';
import {
  SkeletonCard,
  StaggerContainer,
  StaggerItem,
} from '../components/common/MotionPrimitives';

const CATEGORIES = [
  'all',
  'conference',
  'workshop',
  'meetup',
  'hackathon',
  'webinar',
  'concert',
  'sports',
  'networking',
  'cultural',
  'other',
];

const MODES = ['all', 'in-person', 'online', 'hybrid'];

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeFilter, setTimeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all');
  const [pricingFilter, setPricingFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { user } = useAuth();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        const params = {};
        if (categoryFilter !== 'all') params.category = categoryFilter;
        if (modeFilter !== 'all') params.mode = modeFilter;
        if (pricingFilter === 'free') params.isFree = true;
        if (pricingFilter === 'paid') params.isFree = false;
        if (searchQuery.trim()) params.search = searchQuery.trim();

        const data = await eventService.getAllEvents(params);
        const eventsData = Array.isArray(data) ? data : data.data || [];
        setEvents(eventsData);
        setError(null);
      } catch (err) {
        console.error('Failed to fetch events:', err);
        setError('Failed to load events. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchEvents, 200);
    return () => clearTimeout(timer);
  }, [categoryFilter, modeFilter, pricingFilter, searchQuery]);

  const filteredEvents = events.filter((event) => {
    const eventEnd = new Date(event.endDate || event.date);
    const now = new Date();
    if (timeFilter === 'upcoming') return eventEnd >= now;
    if (timeFilter === 'joined') return event.isRegistered;
    if (timeFilter === 'past') return eventEnd < now;
    return true;
  });

  const canCreateEvent = Boolean(user);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Explore Events
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Discover conferences, workshops, hackathons, meetups, and live gatherings.
          </p>
        </div>
        {canCreateEvent && (
          <Link
            to="/events/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 transition"
          >
            <Plus className="w-4 h-4" />
            Create Event
          </Link>
        )}
      </div>

      {/* Search & Filters */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, location, or tag..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100 transition"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-700 capitalize focus:bg-white focus:border-indigo-500 focus:outline-none"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'all' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={modeFilter}
              onChange={(e) => setModeFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-700 capitalize focus:bg-white focus:border-indigo-500 focus:outline-none"
            >
              {MODES.map((m) => (
                <option key={m} value={m}>
                  {m === 'all' ? 'All Modes' : m}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={pricingFilter}
              onChange={(e) => setPricingFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2 text-sm text-slate-700 focus:bg-white focus:border-indigo-500 focus:outline-none"
            >
              <option value="all">Any Price</option>
              <option value="free">Free Only</option>
              <option value="paid">Paid Tickets</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-slate-400" />
            {['all', 'upcoming', 'past', 'joined'].map((tab) => (
              <button
                key={tab}
                type="button"
                aria-pressed={timeFilter === tab}
                onClick={() => setTimeFilter(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                  timeFilter === tab
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {tab === 'all' ? 'All Dates' : tab}
              </button>
            ))}
          </div>
          <span className="text-xs font-medium text-slate-500">
            Showing {filteredEvents.length} {filteredEvents.length === 1 ? 'event' : 'events'}
          </span>
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <SkeletonCard key={n} />
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Grid */}
      {!loading && !error && (
        <>
          {filteredEvents.length > 0 ? (
            <StaggerContainer className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((event) => (
                <StaggerItem key={event._id}>
                  <EventCard event={event} />
                </StaggerItem>
              ))}
            </StaggerContainer>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 px-6 text-center">
              <CalendarDays className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-base font-semibold text-slate-800">No matching events found</p>
              <p className="text-sm text-slate-500 mt-1">
                Try adjusting your filters or search query.
              </p>
              {canCreateEvent && (
                <Link
                  to="/events/create"
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition"
                >
                  <Plus className="w-4 h-4" />
                  Create an event
                </Link>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default EventsPage;
