const express = require('express');
const router = express.Router();
const supabase = require('../config/supabase');

router.get('/stats', async (req, res) => {
  try {
    const { count: total_donors } = await supabase.from('donors').select('*', { count: 'exact', head: true });
    
    // For donations this month, we would ideally filter by date.
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    const { count: donations_this_month } = await supabase.from('donations')
        .select('*', { count: 'exact', head: true })
        .gte('donated_on', startOfMonth.toISOString());
    
    const { count: pending_requests } = await supabase.from('blood_requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Pending');
        
    const { count: critical_requests } = await supabase.from('blood_requests')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Pending')
        .eq('urgency', 'Critical');

    const { count: units_available } = await supabase.from('blood_inventory')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Available');

    const { count: blood_banks } = await supabase.from('blood_banks')
        .select('*', { count: 'exact', head: true });

    res.json({
        total_donors: total_donors || 0,
        donations_this_month: donations_this_month || 0,
        pending_requests: pending_requests || 0,
        critical_requests: critical_requests || 0,
        units_available: units_available || 0,
        blood_banks: blood_banks || 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/inventory-by-type', async (req, res) => {
  try {
    const { data: units, error } = await supabase
      .from('blood_inventory')
      .select('blood_type')
      .eq('status', 'Available');

    if (error) throw error;
    
    const types = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
    const counts = {};
    types.forEach(t => counts[t] = 0);
    
    units.forEach(u => {
        if (counts[u.blood_type] !== undefined) counts[u.blood_type]++;
    });

    const result = types.map(t => ({
        blood_type: t,
        units: counts[t],
        low: counts[t] < 10
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/urgent-requests', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('blood_requests')
      .select('request_id, hospital_name, blood_type, units_needed, urgency, requested_at')
      .in('urgency', ['Urgent', 'Critical'])
      .in('status', ['Pending', 'Partially Fulfilled'])
      .order('requested_at', { ascending: false })
      .limit(10);

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/top-donors', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('donors')
      .select('donor_id, full_name, total_donations, blood_type')
      .order('total_donations', { ascending: false })
      .limit(5);

    if (error) throw error;
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
