const express = require('express');
const router = express.Router();
const donorService = require('../services/donorService');

const supabase = require('../config/supabase');

router.get('/', async (req, res) => {
  try {
    let query = supabase.from('donations').select('*, donors(full_name, blood_type), blood_banks(name)');
    
    if (req.query.status) {
      query = query.eq('status', req.query.status);
    }
    if (req.query.donor_id) {
      query = query.eq('donor_id', req.query.donor_id);
    }
    if (req.query.component) {
      query = query.eq('component', req.query.component);
    }

    // order by most recent
    query = query.order('donated_on', { ascending: false });

    const { data, error } = await query;
    if (error) throw error;
    
    // Map data to match what frontend expects
    const formattedData = data.map(d => ({
        ...d,
        donor_name: d.donors?.full_name,
        blood_type: d.donors?.blood_type,
        bank_name: d.blood_banks?.name
    }));

    res.json(formattedData);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const donationResult = await donorService.createDonation(req.body);
    res.status(201).json(donationResult);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
