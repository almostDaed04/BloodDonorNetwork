const router = require('express').Router();
const requestController = require('../controllers/requestController');

router.get('/', requestController.getAllRequests);

router.post('/', requestController.createRequest);

router.post('/:id/fulfill', requestController.fulfillRequest);

router.post('/:id/cancel', requestController.cancelRequest);

module.exports = router;