const express = require('express');
const router = express.Router();
const donorController = require('../controllers/donorController');

// Create a donor
router.post('/', donorController.createDonor);

// List all donors
router.get('/', donorController.getAllDonors);

// Update a donor
router.put('/:id', donorController.updateDonor);

// Delete a donor
router.delete('/:id', donorController.deleteDonor);

module.exports = router;