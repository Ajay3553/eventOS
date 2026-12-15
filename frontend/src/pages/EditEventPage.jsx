import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { eventService } from '../services';
import { useAuth } from '../context/AuthContext';
import EventForm from '../components/events/EventForm';
import { LoadingSpinner } from '../components/common/MotionPrimitives';

const EditEventPage = () => {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const eventData = await eventService.getEventById(eventId);
        const currentUserId = user?.id || user?._id;

        if (user && (currentUserId === eventData.createdBy || user.role === 'admin')) {
          const eventDate = new Date(eventData.date);
          const formattedDate = eventDate.toISOString().split('T')[0];
          const formattedTime = eventDate.toTimeString().split(' ')[0].substring(0, 5);

          setEvent({
            ...eventData,
            date: formattedDate,
            time: formattedTime,
            endDate: eventData.endDate ? new Date(eventData.endDate).toISOString().split('T')[0] : '',
            registrationDeadline: eventData.registrationDeadline
              ? new Date(eventData.registrationDeadline).toISOString().split('T')[0]
              : '',
          });
        } else {
          setError('You do not have permission to edit this event.');
        }
      } catch (err) {
        console.error('Failed to fetch event:', err);
        setError('Failed to load event details. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId, user]);

  const handleSubmit = async (eventData) => {
    setSubmitting(true);
    setError(null);

    try {
      const combinedData = {
        ...eventData,
        date: new Date(`${eventData.date}T${eventData.time}`).toISOString(),
        endDate: eventData.endDate ? new Date(eventData.endDate).toISOString() : undefined,
        registrationDeadline: eventData.registrationDeadline
          ? new Date(eventData.registrationDeadline).toISOString()
          : undefined,
      };
      delete combinedData.time;

      await eventService.updateEvent(eventId, combinedData);
      navigate(`/events/${eventId}`);
    } catch (err) {
      setError(err.message || 'Failed to update event. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading event details..." size="lg" />;
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-8 max-w-md mx-auto text-center shadow-xs">
        <AlertCircle className="h-10 w-10 text-rose-500 mx-auto" />
        <h2 className="mt-4 font-display text-lg font-bold text-slate-900">{error}</h2>
        <Link to={`/events/${eventId}`} className="mt-5 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-700">
          Back to Event
        </Link>
      </div>
    );
  }

  if (!event) return null;

  return (
    <div className="space-y-6">
      <Link to={`/events/${eventId}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="w-4 h-4" />
        Back to Event
      </Link>

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-100">
          <h1 className="font-display text-2xl font-bold text-slate-900">Edit Event</h1>
          <p className="mt-1 text-sm text-slate-500">Update the details of your event.</p>
        </div>

        <div className="p-6">
          <EventForm
            initialData={event}
            onSubmit={handleSubmit}
            isSubmitting={submitting}
            submitButtonText="Update Event"
          />
        </div>
      </div>
    </div>
  );
};

export default EditEventPage;
