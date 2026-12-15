import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  Globe,
  MapPin,
  Megaphone,
  Plus,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { useAuth } from '../context';
import { announcementService, eventService, leaderboardService } from '../services';
import {
  HoverCard,
  LoadingSpinner,
  StaggerContainer,
  StaggerItem,
} from '../components/common/MotionPrimitives';

const HomePage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState([]);
  const [totalEventsCount, setTotalEventsCount] = useState(0);
  const [error, setError] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [leaderboardData, setLeaderboardData] = useState([]);

  const defaultEventImage = '/images/default-event.jpg';

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const eventsData = await eventService.getAllEvents();
        const eventsArray = Array.isArray(eventsData) ? eventsData : eventsData.data || [];
        setTotalEventsCount(eventsArray.length);

        eventsArray.sort((a, b) => new Date(a.date) - new Date(b.date));
        const upcomingEventsData = eventsArray
          .filter((ev) => new Date(ev.endDate || ev.date) >= new Date() && ev.status !== 'cancelled')
          .slice(0, 3);
        setEvents(upcomingEventsData);

        const announcementsData = await announcementService.getAllAnnouncements({ isPublished: true });
        const announcementsArray = Array.isArray(announcementsData)
          ? announcementsData
          : announcementsData.data || [];
        announcementsArray.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        setAnnouncements(announcementsArray.slice(0, 3));

        try {
          const topPerformersData = await leaderboardService.getTopPerformers();
          const formattedLeaderboardData = (topPerformersData || [])
            .slice(0, 5)
            .map((performer, index) => ({
              id: performer.userId || index + 1,
              name: performer.userName,
              organization: performer.organization || 'Independent',
              eventCountStr: `${performer.eventCount} ${performer.eventCount === 1 ? 'Event' : 'Events'}`,
              score: performer.totalScore,
            }));
          setLeaderboardData(formattedLeaderboardData);
        } catch {
          setLeaderboardData([]);
        }

        setError(null);
      } catch (err) {
        console.error('Failed to fetch home data:', err);
        setError('Failed to load dashboard data. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading your event workspace..." size="lg" />;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700">
        <p className="font-semibold">Unable to load dashboard</p>
        <p className="text-sm mt-1">{error}</p>
      </div>
    );
  }

  const canCreate = user && (user.role === 'organizer' || user.role === 'admin');

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 text-white shadow-lg">
        <img
          src="/images/hero-banner.jpg"
          alt="EventOS Hero"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-indigo-950/50" />

        <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-14 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 px-3 py-1 text-xs font-medium text-cyan-200">
              <Sparkles className="w-3.5 h-3.5" />
              Welcome back{user?.firstName ? `, ${user.firstName}` : ''}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Discover, host, and experience events without limits.
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              From global conferences and hands-on workshops to hackathons, webinars,
              and community meetups — manage registrations and live updates in one place.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 transition shadow-sm"
              >
                Explore Events
                <ArrowRight className="w-4 h-4" />
              </Link>
              {canCreate && (
                <Link
                  to="/events/create"
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20 transition"
                >
                  <Plus className="w-4 h-4" />
                  Create Event
                </Link>
              )}
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 lg:grid-cols-1 gap-3 shrink-0 lg:w-56">
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-300">Total Events</p>
              <p className="font-display text-2xl font-bold mt-0.5 tabular-nums">{totalEventsCount}</p>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-300">Upcoming</p>
              <p className="font-display text-2xl font-bold mt-0.5 tabular-nums">{events.length}</p>
            </div>
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-3.5">
              <p className="text-[11px] uppercase tracking-wider text-slate-300">Updates</p>
              <p className="font-display text-2xl font-bold mt-0.5 tabular-nums">{announcements.length}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Events */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
              Upcoming Events
            </h2>
            <p className="text-sm text-slate-500">Reserve your spot before capacity fills up</p>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {events.length > 0 ? (
          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <StaggerItem key={event._id}>
                <HoverCard className="h-full">
                  <div className="h-full flex flex-col rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow">
                    <div className="relative h-44 bg-slate-100 overflow-hidden">
                      <img
                        src={event.image || defaultEventImage}
                        alt={event.title}
                        onError={(e) => {
                          e.currentTarget.src = defaultEventImage;
                        }}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="rounded-full bg-slate-950/75 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold capitalize text-white">
                          {event.category || 'event'}
                        </span>
                        <span className="rounded-full bg-white/90 backdrop-blur-md px-2.5 py-0.5 text-[11px] font-semibold capitalize text-slate-800">
                          {event.mode || 'in-person'}
                        </span>
                      </div>
                      <span
                        className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          event.isFree !== false
                            ? 'bg-emerald-500/90 text-white'
                            : 'bg-amber-500/90 text-white'
                        }`}
                      >
                        {event.isFree !== false ? 'Free' : `${event.currency || 'USD'} ${event.price}`}
                      </span>
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <h3 className="font-display text-lg font-bold text-slate-900 line-clamp-1">
                          {event.title}
                        </h3>
                        <p className="text-sm text-slate-500 mt-1.5 line-clamp-2">
                          {event.description}
                        </p>
                      </div>

                      <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                        <div className="flex items-center gap-2">
                          <CalendarDays className="w-4 h-4 text-indigo-500 shrink-0" />
                          <span>{new Date(event.date).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {event.mode === 'online' ? (
                            <Globe className="w-4 h-4 text-cyan-500 shrink-0" />
                          ) : (
                            <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
                          )}
                          <span className="truncate">{event.location}</span>
                        </div>
                        <div className="flex items-center justify-between pt-2">
                          <span className="inline-flex items-center gap-1.5 text-slate-500">
                            <Users className="w-4 h-4 text-slate-400" />
                            {event.participants?.length || 0} / {event.capacity}
                          </span>
                          <Link
                            to={`/events/${event._id}`}
                            className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700"
                          >
                            Details
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                </HoverCard>
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <CalendarDays className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-600">No upcoming events scheduled yet.</p>
            <Link
              to="/events"
              className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Browse all events
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </section>

      {/* Bottom Grid: Announcements & Top Performers */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Announcements */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <Megaphone className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Latest Announcements
                </h3>
                <p className="text-xs text-slate-500">Real-time updates from organizers</p>
              </div>
            </div>
            <Link to="/announcements" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              View all
            </Link>
          </div>

          <div className="space-y-3">
            {announcements.length > 0 ? (
              announcements.map((item) => (
                <div
                  key={item._id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 hover:bg-slate-50 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-semibold text-slate-900 line-clamp-1">{item.title}</h4>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        item.priority === 'high'
                          ? 'bg-rose-100 text-rose-700'
                          : item.priority === 'medium'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {item.priority || 'info'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.content}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500 py-6 text-center">No announcements yet.</p>
            )}
          </div>
        </div>

        {/* Leaderboard Preview */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Trophy className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  Top Performers
                </h3>
                <p className="text-xs text-slate-500">Competitive &amp; hackathon standings</p>
              </div>
            </div>
            <Link to="/leaderboard" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">
              Full board
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-2.5 pr-3">Rank</th>
                  <th className="pb-2.5 pr-3">Participant</th>
                  <th className="pb-2.5 pr-3">Organization</th>
                  <th className="pb-2.5 text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leaderboardData.length > 0 ? (
                  leaderboardData.map((entry, idx) => (
                    <tr key={entry.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                            idx === 0
                              ? 'bg-amber-100 text-amber-700'
                              : idx === 1
                              ? 'bg-slate-200 text-slate-700'
                              : idx === 2
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {idx + 1}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 font-medium text-slate-900">{entry.name}</td>
                      <td className="py-2.5 pr-3 text-slate-500">{entry.organization}</td>
                      <td className="py-2.5 text-right font-semibold text-emerald-600 tabular-nums">
                        {entry.score}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-6 text-center text-slate-500">
                      No leaderboard scores recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
