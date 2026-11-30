const express = require('express');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('./db');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());


function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Acces neautorizat. Lipsește token-ul JWT.' });
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Token invalid sau expirat.' });
    }
    req.user = user;
    next();
  });
}

// Stare API

app.get('/', (req, res) => {
  res.json({
    status: 'online',
    message: 'API-ul Turnout funcționează!',
    endpoints: [
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/events',
      'POST /api/events',
      'POST /api/events/:id/registrations'
    ]
  });
});

//Register si Login

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Numele, emailul și parola sunt obligatorii.' });
  }

  const validRoles = ['volunteer', 'donor', 'coordinator', 'admin'];
  const userRole = validRoles.includes(role) ? role : 'volunteer';

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role`,
      [name, email, passwordHash, userRole]
    );

    res.status(201).json({ message: 'Cont creat cu succes!', user: result.rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Există deja un cont cu acest email.' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Introdu emailul și parola.' });
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Email sau parolă incorectă.' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Autentificare reușită!',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Listare evenimente împreună cu sarcinile și locurile ocupate
app.get('/api/events', async (req, res) => {
  try {
    const eventsRes = await pool.query('SELECT * FROM events ORDER BY event_date ASC');
    const tasksRes = await pool.query(`
      SELECT t.*, COUNT(r.id)::int AS registered_count
      FROM tasks t
      LEFT JOIN registrations r ON r.task_id = t.id
      GROUP BY t.id
      ORDER BY t.id ASC
    `);

    const eventsWithTasks = eventsRes.rows.map((ev) => ({
      ...ev,
      tasks: tasksRes.rows.filter((t) => t.event_id === ev.id)
    }));

    res.json(eventsWithTasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Creare eveniment nou cu sarcinile sale (doar Coordonator / Admin)
app.post('/api/events', authenticateToken, async (req, res) => {
  if (!['coordinator', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Doar coordonatorii sau administratorii pot crea evenimente.' });
  }

  const { title, description, location, event_date, tasks } = req.body;
  if (!title || !event_date) {
    return res.status(400).json({ error: 'Titlul și data evenimentului sunt obligatorii.' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const eventRes = await client.query(
      `INSERT INTO events (title, description, location, event_date, coordinator_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [title, description, location, event_date, req.user.id]
    );
    const newEvent = eventRes.rows[0];

    const createdTasks = [];
    if (Array.isArray(tasks)) {
      for (const task of tasks) {
        const taskRes = await client.query(
          `INSERT INTO tasks (event_id, title, description, max_volunteers, default_hours)
           VALUES ($1, $2, $3, $4, $5) RETURNING *`,
          [newEvent.id, task.title, task.description || '', task.max_volunteers, task.default_hours || 2]
        );
        createdTasks.push(taskRes.rows[0]);
      }
    }

    await client.query('COMMIT');
    res.status(201).json({ ...newEvent, tasks: createdTasks });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

// Înscriere voluntar la o sarcină (tranzacție SQL cu blocare de rând)
app.post('/api/events/:id/registrations', authenticateToken, async (req, res) => {
  const eventId = parseInt(req.params.id, 10);
  const { task_id } = req.body;

  if (!task_id) {
    return res.status(400).json({ error: 'Specifică ID-ul sarcinii (task_id).' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const taskRes = await client.query(
      'SELECT * FROM tasks WHERE id = $1 AND event_id = $2 FOR UPDATE',
      [task_id, eventId]
    );

    if (taskRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Sarcina nu a fost găsită pentru acest eveniment.' });
    }

    const countRes = await client.query(
      'SELECT COUNT(*)::int AS count FROM registrations WHERE task_id = $1',
      [task_id]
    );

    if (countRes.rows[0].count >= taskRes.rows[0].max_volunteers) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'Nu mai sunt locuri disponibile pentru această sarcină.' });
    }

    const regRes = await client.query(
      'INSERT INTO registrations (user_id, task_id) VALUES ($1, $2) RETURNING *',
      [req.user.id, task_id]
    );

    await client.query('COMMIT');
    res.status(201).json({ message: 'Te-ai înscris cu succes la sarcină!', registration: regRes.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Ești deja înscris la această sarcină.' });
    }
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Serverul Turnout rulează pe http://localhost:${PORT}`);
});