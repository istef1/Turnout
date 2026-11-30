const express = require('express');
const cors = require('cors');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Rută de stare pentru pagina principală a API-ului
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'API-ul Turnout funcționează!',
    endpoints: ['/api/events']
  });
});

// Rută pentru afișarea evenimentelor din baza de date
app.get('/api/events', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM events ORDER BY event_date ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Serverul Turnout rulează pe http://localhost:${PORT}`);
});