import { useState } from 'react';
import PropTypes from 'prop-types';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import { Loader2, Plus, X } from 'lucide-react';

const EVENT_CATEGORIES = [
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

const EVENT_MODES = ['in-person', 'online', 'hybrid'];
const EVENT_STATUSES = ['published', 'draft', 'cancelled', 'completed'];
const EVENT_VISIBILITIES = ['public', 'private', 'invite-only'];

const EventForm = ({ initialData, onSubmit, isSubmitting, submitButtonText }) => {
  const [formData, setFormData] = useState({
    category: 'other',
    mode: 'in-person',
    meetingLink: '',
    endDate: '',
    registrationDeadline: '',
    isFree: true,
    price: 0,
    currency: 'USD',
    status: 'published',
    visibility: 'public',
    hasLeaderboard: false,
    ...initialData,
  });
  const [tagInput, setTagInput] = useState('');
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === 'checkbox') {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else if (type === 'number') {
      setFormData((prev) => ({ ...prev, [name]: Number(value) || 0 }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !(formData.tags || []).includes(trimmed)) {
      setFormData((prev) => ({ ...prev, tags: [...(prev.tags || []), trimmed] }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: (prev.tags || []).filter((t) => t !== tagToRemove),
    }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title?.trim()) newErrors.title = 'Title is required';
    if (!formData.description?.trim()) newErrors.description = 'Description is required';
    if (!formData.date) newErrors.date = 'Start date is required';
    if (!formData.time) newErrors.time = 'Start time is required';
    if (formData.mode !== 'online' && !formData.location?.trim()) {
      newErrors.location = 'Location is required for in-person or hybrid events';
    }
    if (!formData.capacity || formData.capacity <= 0) {
      newErrors.capacity = 'Capacity must be greater than 0';
    }
    if (!formData.isFree && formData.price < 0) {
      newErrors.price = 'Price cannot be negative';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      onSubmit({
        ...formData,
        location: formData.location?.trim() || (formData.mode === 'online' ? 'Online' : ''),
      });
    }
  };

  const inputClass = (field) =>
    `w-full rounded-xl border bg-slate-50/60 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 transition ${
      errors[field]
        ? 'border-rose-400 focus:ring-rose-100'
        : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-100'
    }`;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2">
          <label htmlFor="title" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Event Title *
          </label>
          <input
            type="text"
            name="title"
            id="title"
            value={formData.title}
            onChange={handleChange}
            className={inputClass('title')}
            placeholder="e.g., Global AI & Cloud Summit 2026"
          />
          {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title}</p>}
        </div>

        <div>
          <label htmlFor="category" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Category
          </label>
          <select
            id="category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            className={`${inputClass('category')} capitalize`}
          >
            {EVENT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="mode" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Event Mode
          </label>
          <select
            id="mode"
            name="mode"
            value={formData.mode}
            onChange={handleChange}
            className={`${inputClass('mode')} capitalize`}
          >
            {EVENT_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            className={inputClass('description')}
            placeholder="Describe what attendees can expect, agenda, speakers, or prerequisites..."
          />
          {errors.description && <p className="mt-1 text-xs text-rose-600">{errors.description}</p>}
        </div>

        <div>
          <label htmlFor="date" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Start Date *
          </label>
          <input
            type="date"
            name="date"
            id="date"
            value={formData.date}
            onChange={handleChange}
            className={inputClass('date')}
          />
          {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date}</p>}
        </div>

        <div>
          <label htmlFor="time" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Start Time *
          </label>
          <input
            type="time"
            name="time"
            id="time"
            value={formData.time}
            onChange={handleChange}
            className={inputClass('time')}
          />
          {errors.time && <p className="mt-1 text-xs text-rose-600">{errors.time}</p>}
        </div>

        <div>
          <label htmlFor="endDate" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            End Date (optional)
          </label>
          <input
            type="date"
            name="endDate"
            id="endDate"
            value={formData.endDate || ''}
            onChange={handleChange}
            className={inputClass('endDate')}
          />
        </div>

        <div>
          <label htmlFor="registrationDeadline" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Registration Deadline (optional)
          </label>
          <input
            type="date"
            name="registrationDeadline"
            id="registrationDeadline"
            value={formData.registrationDeadline || ''}
            onChange={handleChange}
            className={inputClass('registrationDeadline')}
          />
        </div>

        <div>
          <label htmlFor="location" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Location / Venue {formData.mode !== 'online' && '*'}
          </label>
          <input
            type="text"
            name="location"
            id="location"
            value={formData.location}
            onChange={handleChange}
            className={inputClass('location')}
            placeholder={formData.mode === 'online' ? 'Online' : 'Convention Center, Hall B'}
          />
          {errors.location && <p className="mt-1 text-xs text-rose-600">{errors.location}</p>}
        </div>

        {(formData.mode === 'online' || formData.mode === 'hybrid') && (
          <div>
            <label htmlFor="meetingLink" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
              Meeting / Stream Link
            </label>
            <input
              type="url"
              name="meetingLink"
              id="meetingLink"
              value={formData.meetingLink || ''}
              onChange={handleChange}
              className={inputClass('meetingLink')}
              placeholder="https://meet.example.com/room"
            />
          </div>
        )}

        <div>
          <label htmlFor="capacity" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Capacity *
          </label>
          <input
            type="number"
            name="capacity"
            id="capacity"
            min="1"
            value={formData.capacity}
            onChange={handleChange}
            className={inputClass('capacity')}
          />
          {errors.capacity && <p className="mt-1 text-xs text-rose-600">{errors.capacity}</p>}
        </div>

        <div>
          <label htmlFor="image" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Cover Image URL (optional)
          </label>
          <input
            type="url"
            name="image"
            id="image"
            value={formData.image || ''}
            onChange={handleChange}
            className={inputClass('image')}
            placeholder="https://example.com/cover.jpg"
          />
        </div>

        <div>
          <label htmlFor="status" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Status
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className={`${inputClass('status')} capitalize`}
          >
            {EVENT_STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="visibility" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Visibility
          </label>
          <select
            id="visibility"
            name="visibility"
            value={formData.visibility}
            onChange={handleChange}
            className={`${inputClass('visibility')} capitalize`}
          >
            {EVENT_VISIBILITIES.map((vis) => (
              <option key={vis} value={vis}>
                {vis}
              </option>
            ))}
          </select>
        </div>

        {/* Pricing & Leaderboard toggles */}
        <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="isFree"
              checked={formData.isFree}
              onChange={handleChange}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <div>
              <span className="text-sm font-semibold text-slate-800">Free Event</span>
              <p className="text-xs text-slate-500">Uncheck to set a ticket price</p>
            </div>
          </label>

          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              name="hasLeaderboard"
              checked={formData.hasLeaderboard}
              onChange={handleChange}
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <div>
              <span className="text-sm font-semibold text-slate-800">Enable Leaderboard</span>
              <p className="text-xs text-slate-500">Track participant scores &amp; rankings</p>
            </div>
          </label>

          {!formData.isFree && (
            <div className="sm:col-span-2 grid grid-cols-2 gap-3 pt-2 border-t border-slate-200">
              <div>
                <label htmlFor="price" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                  Ticket Price
                </label>
                <input
                  type="number"
                  name="price"
                  id="price"
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  className={inputClass('price')}
                />
              </div>
              <div>
                <label htmlFor="currency" className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1">
                  Currency
                </label>
                <input
                  type="text"
                  name="currency"
                  id="currency"
                  maxLength={5}
                  value={formData.currency}
                  onChange={handleChange}
                  className={inputClass('currency')}
                  placeholder="USD"
                />
              </div>
            </div>
          )}
        </div>

        {/* Tags */}
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-600 mb-1.5">
            Tags
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="Add tag (e.g., AI, Design, Networking)"
              className={inputClass('tags')}
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition shrink-0"
            >
              <Plus className="w-4 h-4" />
              Add
            </button>
          </div>
          {(formData.tags || []).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {formData.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 border border-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-indigo-400 hover:text-indigo-700"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 flex justify-end">
        <motion.button
          type="submit"
          whileHover={isSubmitting ? {} : { scale: 1.01 }}
          whileTap={isSubmitting ? {} : { scale: 0.98 }}
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700 disabled:opacity-60 transition"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
          {isSubmitting ? 'Saving...' : submitButtonText}
        </motion.button>
      </div>
    </form>
  );
};

EventForm.propTypes = {
  initialData: PropTypes.object.isRequired,
  onSubmit: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool,
  submitButtonText: PropTypes.string.isRequired,
};

export default EventForm;
