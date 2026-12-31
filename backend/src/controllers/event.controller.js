import { canManageEvent, eventSummary } from '../utils/eventAccess.js';
import { Announcement } from '../models/announcement.model.js';
import { Event } from '../models/event.model.js';


const createEvent = async (req, res, next) => {
  try {
    const {
      title,
      description,
      date,
      endDate,
      registrationDeadline,
      location,
      mode,
      meetingLink,
      category,
      capacity,
      isFree,
      price,
      currency,
      status,
      visibility,
      hasLeaderboard,
      tags,
      image
    } = req.body;
    const userId = req.user.id;
    
    const organizerName = [req.user.firstName, req.user.lastName].filter(Boolean).join(' ') || 'Organizer';

    // Create new event
    const event = await Event.create({
      title,
      description,
      date,
      ...(endDate && { endDate }),
      ...(registrationDeadline && { registrationDeadline }),
      location: location || (mode === 'online' ? 'Online' : location),
      ...(mode && { mode }),
      ...(meetingLink !== undefined && { meetingLink }),
      ...(category && { category }),
      capacity: parseInt(capacity, 10),
      ...(isFree !== undefined && { isFree }),
      ...(price !== undefined && { price: Number(price) }),
      ...(currency && { currency }),
      ...(status && { status }),
      ...(visibility && { visibility }),
      ...(hasLeaderboard !== undefined && { hasLeaderboard }),
      tags: tags || [],
      createdBy: userId,
      organizerName,
      image: image || ''
    });
    
    // Only advertise published public events.
    if (event.status === 'published' && event.visibility === 'public') {
      try {
        const announcement = await Announcement.create({
          title: `New Event: ${title}`,
          content: `A new event '${title}' has been announced by ${organizerName}.`,
          eventId: event._id,
          priority: 'high',
          createdBy: userId,
          creatorName: organizerName,
          isPublished: true
        });

        if (req.io) {
          req.io.emit('newAnnouncement', { announcement });
        }
      } catch (announceErr) {
        console.error('Failed to announce new event:', announceErr.message);
      }
    }
    
    res.status(201).json({
      success: true,
      message: 'Event created successfully',
      data: eventSummary(event, req.user)
    });
  } catch (error) {
    next(error);
  }
};


const getAllEvents = async (req, res, next) => {
  try {
    const query = {};
    
    // Filter by tags if provided
    if (req.query.tags) {
      const tags = req.query.tags.split(',');
      query.tags = { $in: tags };
    }
    
    // Filter by date range if provided
    if (req.query.startDate && req.query.endDate) {
      query.date = {
        $gte: new Date(req.query.startDate),
        $lte: new Date(req.query.endDate)
      };
    } else if (req.query.startDate) {
      query.date = { $gte: new Date(req.query.startDate) };
    } else if (req.query.endDate) {
      query.date = { $lte: new Date(req.query.endDate) };
    }
    
    // Filter by organizer if provided
    if (req.query.organizer) {
      query.createdBy = req.query.organizer;
    }

    // Filter by category, mode, status, visibility, or free/paid
    if (req.query.category) {
      query.category = req.query.category.toLowerCase();
    }
    if (req.query.mode) {
      query.mode = req.query.mode.toLowerCase();
    }
    if (req.query.status) {
      query.status = req.query.status;
    }
    if (req.query.visibility) {
      query.visibility = req.query.visibility;
    }
    if (req.query.isFree !== undefined) {
      query.isFree = req.query.isFree === 'true';
    }

    // Text search across title, description, location, and tags
    if (req.query.search) {
      const searchRegex = new RegExp(req.query.search.trim(), 'i');
      query.$or = [
        { title: searchRegex },
        { description: searchRegex },
        { location: searchRegex },
        { tags: searchRegex }
      ];
    }
    
    // Get events
    const events = await Event.find(query).sort({ date: 1 });
    
    res.status(200).json({
      success: true,
      count: events.length,
      data: events.map(event => eventSummary(event, req.user))
    });
  } catch (error) {
    next(error);
  }
};


const getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: eventSummary(event, req.user)
    });
  } catch (error) {
    next(error);
  }
};


const updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    // Check if user is authorized to update this event
    if (!canManageEvent(req.user, event)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this event'
      });
    }
    
    const allowedUpdates = [
      'title',
      'description',
      'date',
      'endDate',
      'registrationDeadline',
      'location',
      'mode',
      'meetingLink',
      'category',
      'capacity',
      'isFree',
      'price',
      'currency',
      'status',
      'visibility',
      'hasLeaderboard',
      'tags',
      'image'
    ];
    const updates = {};
    for (const field of allowedUpdates) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    event = await Event.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );
    
    res.status(200).json({
      success: true,
      message: 'Event updated successfully',
      data: eventSummary(event, req.user)
    });
  } catch (error) {
    next(error);
  }
};


const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    if (!canManageEvent(req.user, event)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this event'
      });
    }
    
    await event.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Event deleted successfully',
      data: {}
    });
  } catch (error) {
    next(error);
  }
};


const registerForEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    if (String(event.createdBy) === req.user.id) {
      return res.status(403).json({ success: false, message: 'You already organize this event' });
    }

    // Check if event is cancelled
    if (event.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot register for a cancelled event'
      });
    }

    // Check if registration deadline has passed
    if (event.registrationDeadline && new Date() > new Date(event.registrationDeadline)) {
      return res.status(400).json({
        success: false,
        message: 'Registration deadline has passed'
      });
    }

    // Check if event is in the past
    if (new Date(event.endDate || event.date) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Cannot register for past events'
      });
    }
    
    // Check if event is full
    if (event.participants.length >= event.capacity) {
      return res.status(400).json({
        success: false,
        message: 'Event is at full capacity'
      });
    }
    
    // Check if user is already registered
    if (event.isUserRegistered(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'You are already registered for this event'
      });
    }
    
    const { specialRequirements, name, email } = req.body;
    
    // Add user to participants
    event.participants.push({
      userId: req.user.id,
      name: name || `${req.user.firstName || ''} ${req.user.lastName || ''}`.trim() || 'Participant',
      email: email || req.user.email || 'No email provided',
      organization: req.user.organization || 'No organization',
      specialRequirements: specialRequirements || ''
    });
    
    await event.save();
    
    res.status(200).json({
      success: true,
      message: 'Successfully registered for event',
      data: eventSummary(event, req.user)
    });
  } catch (error) {
    next(error);
  }
};


const cancelRegistration = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    if (!event.isUserRegistered(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: 'You are not registered for this event'
      });
    }
    
    event.participants = event.participants.filter(
      participant => participant.userId.toString() !== req.user.id.toString()
    );
    
    await event.save();
    
    res.status(200).json({
      success: true,
      message: 'Registration cancelled successfully',
      data: eventSummary(event, req.user)
    });
  } catch (error) {
    next(error);
  }
};


const getEventParticipants = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    
    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    if (!canManageEvent(req.user, event)) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view participants'
      });
    }
    
    res.status(200).json({
      success: true,
      count: event.participants.length,
      data: event.participants
    });
  } catch (error) {
    next(error);
  }
};

export {
    cancelRegistration, createEvent, deleteEvent, getAllEvents,
    getEventById, getEventParticipants, registerForEvent, updateEvent
};

