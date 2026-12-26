const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/graph.controller');
router.get('/route', auth, controller.findRoute);
module.exports = router;
