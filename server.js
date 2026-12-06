require('dotenv').config();

const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN = process.env.ADMIN_PASSWORD || 'change-me-123';
const FILE = path.join(__dirname, 'data.json');

const DEFAULTS = {
  appointments: [],
  posts: [],
  chamber: {
    place: 'Rafatullah Community Hospital, বগুড়া',
    days: 'শনি – বৃহস্পতিবার',
    time: 'বিকাল ৪টা – রাত ৮টা',
    fee: '৫০০ টাকা',
    followup: '১ মাসের মধ্যে ২৫০ টাকা'
  }
};

const load = () => {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch {
    return structuredClone(DEFAULTS);
  }
};

const save = d => {
  fs.writeFileSync(FILE, JSON.stringify(d, null, 1));
};

const clip = (s, n) => String(s ?? '').trim().slice(0, n);
const id = () => crypto.randomBytes(6).toString('hex');

// Middleware
app.use(express.json({ limit: '50kb' }));
const publicFiles = new Set([
  '/index.html',
  '/admin.html',
  '/doctor.jpg',
  '/rabbi.jpg'
]);

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();

  const requestPath = req.path === '/' ? '/index.html' : req.path;
  if (!publicFiles.has(requestPath)) return next();

  res.sendFile(path.join(__dirname, requestPath.slice(1)));
});

// Admin Authentication
function auth(req, res, next) {
  const a = Buffer.from(String(req.get('x-admin-key') || ''));
  const b = Buffer.from(ADMIN);

  if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
    return next();
  }

  res.status(401).json({ error: 'পাসওয়ার্ড ভুল' });
}

// Appointment Rate Limit
const hits = new Map();

function limit(req, res, next) {
  const now = Date.now();
  const k = req.ip;

  const arr = (hits.get(k) || []).filter(t => now - t < 3600e3);

  if (arr.length >= 5) {
    return res.status(429).json({
      error: 'অনেকবার চেষ্টা হয়েছে, পরে আবার করুন'
    });
  }

  arr.push(now);
  hits.set(k, arr);
  next();
}

// Public Routes
app.get('/api/chamber', (req, res) => {
  res.json(load().chamber || DEFAULTS.chamber);
});

app.get('/api/posts', (req, res) => {
  res.json(load().posts.slice().reverse());
});

app.post('/api/appointments', limit, (req, res) => {
  const b = req.body || {};

  const name = clip(b.name, 80);
  const phone = clip(b.phone, 11);
  const date = clip(b.date, 10);

  if (
    !name ||
    !/^01\d{9}$/.test(phone) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return res.status(400).json({ error: 'তথ্য ঠিক নেই' });
  }

  const d = load();

  d.appointments.push({
    id: id(),
    name,
    phone,
    date,
    problem: clip(b.problem, 500),
    status: 'নতুন',
    createdAt: new Date().toISOString()
  });

  save(d);
  res.status(201).json({ ok: true });
});

// Admin Routes
app.get('/api/admin/appointments', auth, (req, res) => {
  res.json(load().appointments.slice().reverse());
});

app.patch('/api/admin/appointments/:id', auth, (req, res) => {
  const d = load();
  const a = d.appointments.find(x => x.id === req.params.id);

  if (!a) return res.sendStatus(404);

  a.status = clip(req.body.status, 20) || a.status;

  save(d);
  res.json(a);
});

app.delete('/api/admin/appointments/:id', auth, (req, res) => {
  const d = load();

  d.appointments = d.appointments.filter(
    x => x.id !== req.params.id
  );

  save(d);
  res.json({ ok: true });
});

app.post('/api/admin/posts', auth, (req, res) => {
  const title = clip(req.body.title, 120);
  const body = clip(req.body.body, 4000);

  if (!title || !body) {
    return res.status(400).json({
      error: 'শিরোনাম ও লেখা দিন'
    });
  }

  const d = load();

  d.posts.push({
    id: id(),
    title,
    body,
    createdAt: new Date().toISOString()
  });

  save(d);
  res.status(201).json({ ok: true });
});

app.delete('/api/admin/posts/:id', auth, (req, res) => {
  const d = load();

  d.posts = d.posts.filter(x => x.id !== req.params.id);

  save(d);
  res.json({ ok: true });
});

app.put('/api/admin/chamber', auth, (req, res) => {
  const d = load();
  const c = req.body || {};

  d.chamber = {
    place: clip(c.place, 150),
    days: clip(c.days, 80),
    time: clip(c.time, 80),
    fee: clip(c.fee, 60),
    followup: clip(c.followup, 80)
  };

  save(d);
  res.json(d.chamber);
});

// Start Server
app.listen(PORT, '0.0.0.0', () => {
  console.log(`চালু: http://localhost:${PORT}`);
  console.log(`অ্যাডমিন: http://localhost:${PORT}/admin.html`);
});
