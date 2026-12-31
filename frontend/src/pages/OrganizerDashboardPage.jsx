import EventCard from '../components/events/EventCard';
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context';
import { eventService } from '../services';

const OrganizerDashboardPage = () => {
  const { user } = useAuth();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      if (!user) return;
      try {
        setLoading(true);
        const response = await eventService.getAllEvents({ organizer: user.id || user._id });
        setEvents(response.data);
      } catch (err) {
        console.error('Failed to fetch events:', err);
        setError('Failed to load events. Please try again later.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchEvents();
  }, [user]);

  return (
    <div className="space-y-6">
      <header className="rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-indigo-800 text-white p-6 sm:p-9">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <h1 className="font-display text-3xl font-bold">Organizer Hub</h1>
            <p className="mt-2 text-indigo-100">Open an event to manage its roster, scores and announcements.</p>
          </div>
          <Link className="rounded-xl bg-white px-5 py-3 font-semibold text-indigo-800 hover:bg-indigo-50" to="/events/create">+ Create Event</Link>
        </div>
        {!loading && !error && <div className="flex gap-8 mt-7 border-t border-white/15 pt-5">
          <div><strong className="block text-2xl">{events.length}</strong>Events created</div>
          <div><strong className="block text-2xl">{events.reduce((n,e) => n + e.participantCount, 0)}</strong>Registrations</div>
        </div>}
      </header>
      {loading ? <p role="status">Loading events...</p> : error ? <p role="alert">{error}</p> :
        events.length ? <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {events.map(event => <EventCard key={event._id} event={event} />)}
        </div> : <div className="rounded-2xl border border-dashed border-indigo-200 p-10 text-center bg-white">
          <h2 className="font-semibold text-lg">Create your first event</h2>
          <p className="mt-2 text-slate-600">You automatically become its organizer. Events you join stay under Events.</p>
        </div>}
    </div>
  );
};

export default OrganizerDashboardPage;