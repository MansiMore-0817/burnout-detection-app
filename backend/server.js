const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');
const { readDb, writeDb } = require('./db');
const { analyzeEmotion } = require('./services/gemini-service');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const SECRET = process.env.JWT_SECRET || 'hackathon_secret_123';

app.use(cors());
app.use(bodyParser.json());

const authenticate = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
};

app.post('/auth/signup', (req, res) => {
  const { email, password } = req.body;
  const db = readDb();
  if (db.users.find(u => u.email === email))
    return res.status(400).json({ message: 'User already exists' });
  db.users.push({ id: Date.now(), email, password: bcrypt.hashSync(password, 10) });
  writeDb(db);
  res.status(201).json({ message: 'User created' });
});

app.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  const db = readDb();
  const user = db.users.find(u => u.email === email);
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ message: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, email: user.email }, SECRET, { expiresIn: '1d' });
  res.json({ token, user: { id: user.id, email: user.email } });
});

app.post('/analyze', authenticate, async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ message: 'Text is required' });
  const analysis = await analyzeEmotion(text);
  const entry = { id: Date.now(), userId: req.user.id, text, timestamp: new Date().toISOString(), ...analysis };
  const db = readDb();
  db.entries.push(entry);
  writeDb(db);
  res.json(entry);
});

app.get('/entries', authenticate, (req, res) => {
  const db = readDb();
  res.json(db.entries.filter(e => e.userId === req.user.id).sort((a,b) => new Date(b.timestamp)-new Date(a.timestamp)));
});

// NEW: Delete entry
app.delete('/entries/:id', authenticate, (req, res) => {
  const db = readDb();
  const entryId = parseInt(req.params.id);
  const entry = db.entries.find(e => e.id === entryId);
  if (!entry) return res.status(404).json({ message: 'Entry not found' });
  if (entry.userId !== req.user.id) return res.status(403).json({ message: 'Forbidden' });
  db.entries = db.entries.filter(e => e.id !== entryId);
  writeDb(db);
  res.json({ message: 'Entry deleted' });
});

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// DEBUG: Test Gemini key — open http://localhost:5000/debug-gemini in browser
app.get('/debug-gemini', async (req, res) => {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.json({ status: 'ERROR', reason: 'GEMINI_API_KEY is missing from .env' });
  if (key.length < 10) return res.json({ status: 'ERROR', reason: 'GEMINI_API_KEY looks invalid (too short)' });

  try {
    const result = await analyzeEmotion("I feel stressed and overwhelmed with work today.");
    res.json({ status: 'OK', key_prefix: key.slice(0, 8) + '...', result });
  } catch (err) {
    res.json({ status: 'ERROR', reason: err.message });
  }
});
app.listen(PORT, () => console.log(`Backend running on port ${PORT}`));