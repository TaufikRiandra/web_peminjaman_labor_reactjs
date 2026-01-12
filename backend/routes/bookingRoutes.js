// ============================================
// FILE: routes/bookingRoutes.js
// ============================================
const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { auth, authorize } = require('../middleware/auth');

router.post('/', auth, bookingController.createBooking);
router.get('/my-bookings', auth, bookingController.getMyBookings);
router.get('/', auth, authorize('admin'), bookingController.getAllBookings);
router.put('/:id/status', auth, authorize('admin'), bookingController.updateBookingStatus);

module.exports = router;