import { Router } from 'express';
import { createAnnouncement, getAllAnnouncements, getAnnouncementById, updateAnnouncement, deleteAnnouncement, getAnnouncementsByEvent } from '../controllers/announcement.controller.js';
import { protect, optionalAuth } from '../middleware/auth.middleware.js';

const router = Router();

// Public routes
router.get('/', optionalAuth, getAllAnnouncements);
router.get('/event/:eventId', optionalAuth, getAnnouncementsByEvent);
router.get('/:id', optionalAuth, getAnnouncementById);

// Protected routes
router.post('/', protect, createAnnouncement);
router.put('/:id', protect, updateAnnouncement);
router.delete('/:id', protect, deleteAnnouncement);

export default router;
