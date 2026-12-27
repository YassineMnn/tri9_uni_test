const router = require('express').Router();
const auth = require('../middleware/auth');
const controller = require('../controllers/graph.controller');
router.get('/route', auth, controller.findRoute);
router.get("/recommendations",auth,controller.recommend);
module.exports = router;
