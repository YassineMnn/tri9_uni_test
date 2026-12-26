const router = require('express').Router();
const controller = require('../controllers/trips.controller');
const auth = require('../middleware/auth');

// Public ride search
router.get('/', controller.search);

// Authenticated driver actions
router.post('/', auth, controller.create);
router.get('/my', auth, controller.myTrips);
router.put('/:id', auth, controller.update);
router.delete('/:id', auth, controller.remove);

module.exports = router;