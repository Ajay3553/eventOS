import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  Edit3,
  ExternalLink,
  Globe,
  MapPin,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { eventService } from '../services';
import { useAuth } from '../context/AuthContext';
import EventRegistrationForm from '../components/events/EventRegistrationForm';
import EventAnnouncements from '../components/events/EventAnnouncements';
import { LoadingSpinner } from '../components/common/MotionPrimitives';

const DEFAULT_EVENT_IMAGE = '/images/default-event.jpg';

const EventDetailPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);
  const [isRegistered, setIsRegistered] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);

  const currentUserId = user?.id || user?._id;
  const isEventCreator = event && user && (event.createdBy === currentUserId || user.role === 'admin');

  const fetchParticipants = async (details) => {
    try {
      const current = details || await eventService.getEventById(eventId);
      setEvent(current);
      setIsRegistered(current.isRegistered);
      if (current.createdBy === currentUserId || user?.role === 'admin') {
        const roster = await eventService.getEventParticipants(eventId);
        setParticipants(roster?.data || roster || []);
      }
    } catch {
      setParticipants([]);
    }
  };

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      if (!eventId) {
        setError('Invalid event ID');
        return;
      }
      const eventData = await eventService.getEventById(eventId);
      await fetchParticipants(eventData);
    } catch {
      setError('Failed to load event details. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (eventId) {
      fetchEventDetails();
    } else {
      setError('No event ID provided');
      setLoading(false);
    }

    const participantPolling = setInterval(() => {
      if (eventId && user) fetchParticipants();
    }, 10000);

    return () => clearInterval(participantPolling);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId, user]);

  const handleRegister = () => {
    if (!user) {
      navigate('/login', { state: { from: `/events/${eventId}` } });
      return;
    }
    if (event.createdBy === currentUserId) return;
    setShowRegistrationForm(true);
  };

  const handleCancelRegistration = async () => {
    try {
      setActionError(null);
      await eventService.cancelRegistration(eventId);
      setIsRegistered(false);
      fetchParticipants();
    } catch (err) {
      setActionError(err.message || 'Failed to cancel registration');
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      try {
        await eventService.deleteEvent(eventId);
        navigate('/events');
      } catch (err) {
        setActionError(err.message || 'Failed to delete event');
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString || isNaN(new Date(dateString))) return 'Date not specified';
    return new Date(dateString).toLocaleString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return <LoadingSpinner label="Loading event details..." size="lg" />;
  }

  if (error || !event) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 max-w-md mx-auto text-center shadow-xs">
        <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
        <h2 className="mt-4 font-display text-lg font-bold text-slate-900">
          {error || 'Event not found'}
        </h2>
        <Link to="/events" className="mt-5 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-700">
          Back to Events
        </Link>
      </div>
    );
  }

  const isFull = event.participantCount >= (event.capacity || 0);
  const isCancelled = event.status === 'cancelled';

  return (
    <div className="space-y-6">
      <Link to="/events" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="w-4 h-4" />
        Back to Events
      </Link>

      {/* Hero Cover Card */}
      <div className="rounded-3xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="relative h-56 sm:h-72 bg-slate-900">
          <img
            src={event.image || DEFAULT_EVENT_IMAGE}
            alt={event.title}
            onError={(e) => {
              e.currentTarget.src = DEFAULT_EVENT_IMAGE;
            }}
            className="h-full w-full object-cover opacity-85"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />
          <div className="absolute bottom-5 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4 text-white">
            <div className="space-y-2">
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-indigo-500/90 px-3 py-0.5 text-xs font-semibold capitalize">
                  {event.category || 'event'}
                </span>
                <span className="rounded-full bg-white/15 backdrop-blur-md px-3 py-0.5 text-xs font-semibold capitalize">
                  {event.mode || 'in-person'}
                </span>
                <span className="rounded-full bg-emerald-500/90 px-3 py-0.5 text-xs font-semibold">
                  {event.isFree !== false ? 'Free' : `${event.currency || 'USD'} ${event.price}`}
                </span>
                {isCancelled && (
                  <span className="rounded-full bg-rose-500 px-3 py-0.5 text-xs font-semibold">
                    Cancelled
                  </span>
                )}
              </div>
              <span className="inline-block rounded-full bg-white/95 px-3 py-1 mb-3 text-xs font-bold text-indigo-800">
                {event.createdBy === currentUserId ? 'Organizer' : isRegistered ? 'Registered participant' : 'Participant'}
              </span>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
                {event.title}
              </h1>
              <p className="text-sm text-slate-200">
                Hosted by{' '}
                <span className="font-semibold text-white">
                  {event.organizerName && event.organizerName.trim() !== 'undefined undefined'
                    ? event.organizerName
                    : 'Event Organizer'}
                </span>
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {isEventCreator && (
                <>
                  <Link
                    to={`/events/${eventId}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 backdrop-blur-md border border-white/25 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/25 transition"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/90 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-600 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </>
              )}
              {event.hasLeaderboard && (
                <Link
                  to={`/leaderboard/${eventId}`}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 transition"
                >
                  <Trophy className="w-3.5 h-3.5" />
                  Leaderboard
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <h2 className="font-display text-lg font-bold text-slate-900">About this event</h2>
            <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
              {event.description || 'No description provided.'}
            </p>

            {event.tags && event.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {event.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-5 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <CalendarDays className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Starts</p>
                <p className="font-medium text-slate-800">{formatDate(event.date)}</p>
                {event.endDate && (
                  <p className="text-xs text-slate-500 mt-0.5">
                    Ends: {new Date(event.endDate).toLocaleDateString()}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              {event.mode === 'online' ? (
                <Globe className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
              ) : (
                <MapPin className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Location</p>
                <p className="font-medium text-slate-800">{event.location}</p>
                {event.meetingLink && (isRegistered || isEventCreator) && (
                  <a
                    href={event.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
                  >
                    Join Stream
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Users className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Capacity</p>
                <p className="font-medium text-slate-800 tabular-nums">
                  {event.participantCount} / {event.capacity} registered
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {actionError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {actionError}
        </div>
      )}

      {/* Participant Registration */}
      {event.createdBy !== currentUserId && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-bold text-slate-900">Event Registration</h3>
            <p className="text-sm text-slate-500 mt-0.5">
              {isCancelled
                ? 'This event has been cancelled.'
                : isRegistered
                ? 'You are registered for this event.'
                : isFull
                ? 'This event has reached full capacity.'
                : 'Reserve your spot to receive updates and access details.'}
            </p>
          </div>
          <div>
            {isRegistered ? (
              <button
                type="button"
                onClick={handleCancelRegistration}
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition"
              >
                Cancel Registration
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRegister}
                disabled={isFull || isCancelled}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed transition shadow-xs"
              >
                Register Now
              </button>
            )}
          </div>
        </div>
      )}

      {showRegistrationForm && (
        <EventRegistrationForm
          event={event}
          onClose={() => setShowRegistrationForm(false)}
          onSuccess={() => {
            setIsRegistered(true);
            setShowRegistrationForm(false);
            fetchParticipants();
          }}
        />
      )}

      {/* Participants list for organizers/admins */}
      {isEventCreator && (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
          <h3 className="font-display text-lg font-bold text-slate-900">
            Registered Participants ({participants.length})
          </h3>
          {participants.length > 0 ? (
            <ul className="mt-4 divide-y divide-slate-100">
              {participants.map((participant, idx) => (
                <li key={participant.userId || idx} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {participant.name || 'Unnamed Participant'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {participant.email || 'No email provided'}
                      {participant.organization ? ` • ${participant.organization}` : ''}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 capitalize">
                    {participant.status || 'registered'}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No participants registered yet.</p>
          )}
        </div>
      )}

      {/* Event Announcements */}
      <EventAnnouncements canModify={Boolean(isEventCreator)} eventId={eventId} eventTitle={event?.title} />
    </div>
  );
};

export default EventDetailPage;
