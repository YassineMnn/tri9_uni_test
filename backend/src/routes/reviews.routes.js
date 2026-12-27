const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/reviews.controller');
router.get('/user/:userId', auth, controller.listForDriver);
router.post('/trip/:tripId', auth, controller.create);
module.exports = router;
