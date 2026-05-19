const donorService = require('../services/donorService');

exports.createDonor = async (req, res) => {
  try {
    const donor = await donorService.createDonor(req.body);
    res.status(201).json(donor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.getAllDonors = async (req, res) => {
  try {
    const donors = await donorService.getAllDonors(req.query);
    res.json(donors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.updateDonor = async (req, res) => {
  try {
    const donor = await donorService.updateDonor(req.params.id, req.body);
    res.json(donor);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};

exports.deleteDonor = async (req, res) => {
  try {
    await donorService.deleteDonor(req.params.id);
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};