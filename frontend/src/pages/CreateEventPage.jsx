import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import { eventService } from '../services';
import { useAuth } from '../context/AuthContext';
import EventForm from '../components/events/EventForm';

const CreateEventPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const canCreateEvent = user && (user.role === 'organizer' || user.role === 'admin');

  const initialEventData = {
    title: '',
    description: '',
    date: '',
    time: '',
    endDate: '',
    registrationDeadline: '',
    location: '',
    mode: 'in-person',
    meetingLink: '',
    category: 'other',
    capacity: 50,
    isFree: true,
    price: 0,
    currency: 'USD',
    status: 'published',
    visibility: 'public',
    hasLeaderboard: false,
    tags: [],
    image: '',
  };

  const handleSubmit = async (eventData) => {
    if (!canCreateEvent) {
      setError('You do not have permission to create events.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const combinedData = {
        ...eventData,
        date: new Date(`${eventData.date}T${eventData.time}`).toISOString(),
        endDate: eventData.endDate ? new Date(eventData.endDate).toISOString() : undefined,
        registrationDeadline: eventData.registrationDeadline
          ? new Date(eventData.registrationDeadline).toISOString()
          : undefined,
        organizerName: user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Organizer',
      };
      delete combinedData.time;

      const createdEvent = await eventService.createEvent(combinedData);
      const eventId = createdEvent.data?._id || createdEvent._id;

      if (!eventId) {
        throw new Error('Failed to get event ID from server response');
      }
      navigate(`/events/${eventId}`);
    } catch (err) {
      setError(err.message || 'Failed to create event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!canCreateEvent) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 max-w-md mx-auto text-center shadow-xs">
        <ShieldAlert className="h-10 w-10 text-rose-500 mx-auto" />
        <h2 className="mt-4 font-display text-xl font-bold text-slate-900">Access Denied</h2>
        <p className="mt-2 text-sm text-slate-600">
          Only organizers and administrators can create events.
        </p>
        <Link to="/events" className="mt-6 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-700">
          Back to Events
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/events" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="w-4 h-4" />
        Back to Events
      </Link>

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100">
          <h1 className="font-display text-2xl font-bold text-slate-900">Create New Event</h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure event details, mode, ticketing, and visibility.
          </p>
        </div>

        {error && (
          <div className="mx-6 mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="p-6">
          <EventForm
            initialData={initialEventData}
            onSubmit={handleSubmit}
            isSubmitting={loading}
            submitButtonText="Create Event"
          />
        </div>
      </div>
    </div>
  );
};

export default CreateEventPage;
