const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/profile.controller');
router.get('/', auth, controller.get);
router.put('/', auth, controller.update);
module.exports = router;
