const express = require('express');
const cors = require('cors');
const supabase = require('./config/supabase');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.send('API is running...');
});

app.get('/test-supabase', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('donors')
      .select('*');

    if (error) throw error;

    res.json(data);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: err.message });
  }
});

app.use('/api/requests', require('./routes/requestRoutes'));
app.use('/api/donors', require('./routes/donorRoutes'));
app.use('/api/donations', require('./routes/donationRoutes'));
app.use('/api/hospitals', require('./routes/hospitalRoutes'));
app.use('/api/blood-banks', require('./routes/bloodBankRoutes'));
app.use('/api/staff', require('./routes/staffRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

module.exports = app;