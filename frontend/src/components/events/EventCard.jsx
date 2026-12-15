import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';
import { ArrowRight, CalendarDays, Globe, MapPin, Trophy, Users } from 'lucide-react';
// import { HoverCard } from '../components/common/MotionPrimitives';
import { HoverCard } from '../common/MotionPrimitives';

const DEFAULT_EVENT_IMAGE = '/images/default-event.jpg';

const EventCard = ({ event }) => {
  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  const getStatusBadge = () => {
    if (event.status === 'cancelled') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 text-rose-700">
          Cancelled
        </span>
      );
    }

    const eventEnd = new Date(event.endDate || event.date);
    const eventStart = new Date(event.date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (eventEnd < today) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
          Completed
        </span>
      );
    }
    if (eventStart >= today && eventStart < tomorrow) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700">
          Happening Today
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-100 text-indigo-700">
        Upcoming
      </span>
    );
  };

  return (
    <HoverCard className="h-full">
      <div className="h-full flex flex-col rounded-2xl border border-slate-200/80 bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow">
        <div className="relative h-44 bg-slate-100 overflow-hidden">
          <img
            src={event.image || DEFAULT_EVENT_IMAGE}
            alt={event.title}
            onError={(e) => {
              e.currentTarget.src = DEFAULT_EVENT_IMAGE;
            }}
            className="h-full w-full object-cover"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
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
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-slate-900 line-clamp-1">
                {event.title}
              </h3>
              {getStatusBadge()}
            </div>
            <p className="mt-1.5 text-sm text-slate-500 line-clamp-2">
              {event.description}
            </p>
          </div>

          <div className="space-y-2 text-xs text-slate-600 pt-3 border-t border-slate-100">
            <div className="flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>{formatDate(event.date)}</span>
            </div>
            <div className="flex items-center gap-2">
              {event.mode === 'online' ? (
                <Globe className="w-4 h-4 text-cyan-500 shrink-0" />
              ) : (
                <MapPin className="w-4 h-4 text-indigo-500 shrink-0" />
              )}
              <span className="truncate">{event.location}</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                {event.participants ? `${event.participants.length} / ${event.capacity}` : `0 / ${event.capacity}`} registered
              </span>
            </div>
          </div>
        </div>

        <div className="bg-slate-50/80 border-t border-slate-100 px-5 py-3 flex items-center justify-between text-xs font-semibold">
          <Link
            to={`/events/${event._id}`}
            className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700"
          >
            View details
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          {event.hasLeaderboard && (
            <Link
              to={`/leaderboard/${event._id}`}
              className="inline-flex items-center gap-1 text-amber-600 hover:text-amber-700"
            >
              <Trophy className="w-3.5 h-3.5" />
              Leaderboard
            </Link>
          )}
        </div>
      </div>
    </HoverCard>
  );
};

EventCard.propTypes = {
  event: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    date: PropTypes.string.isRequired,
    location: PropTypes.string.isRequired,
    capacity: PropTypes.number.isRequired,
  }).isRequired,
};

export default EventCard;
