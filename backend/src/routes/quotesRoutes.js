const express = require('express');
const { requireAuth } = require('../middleware/auth');
const quotesController = require('../controllers/quotesController');

const router = express.Router();

router.use(requireAuth);

router.get('/', quotesController.getQuotes);
router.put('/', quotesController.updateQuotes);

module.exports = router;
