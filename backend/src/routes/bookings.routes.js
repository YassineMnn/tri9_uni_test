const router = require('express').Router();
const controller = require('../controllers/bookings.controller');
const auth = require('../middleware/auth');
router.post('/:tripId', auth, controller.create);
router.get('/my', auth, controller.myBookings);
router.patch('/:bookingId/cancel', auth, controller.cancel);
module.exports = router;
