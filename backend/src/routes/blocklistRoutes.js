const express = require('express');
const { requireAuth } = require('../middleware/auth');
const blocklistController = require('../controllers/blocklistController');

const router = express.Router();

router.use(requireAuth);

router.get('/', blocklistController.getBlocklist);
router.post('/', blocklistController.addDomain);
router.delete('/:domain', blocklistController.removeDomain);

module.exports = router;
