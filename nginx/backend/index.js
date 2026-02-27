const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'hostelops_secret_key';

app.use(cors());
app.use(express.json());

// --- Middleware ---
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const isAdmin = (req, res, next) => {
  if (req.user.role !== 'ADMIN') return res.status(403).json({ error: 'Access denied. Admins only.' });
  next();
};

// --- Auth Routes ---
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const stmt = db.prepare('INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');
    const info = stmt.run(name, email, hashedPassword, role || 'STUDENT');
    res.status(201).json({ message: 'User created successfully', userId: info.lastInsertRowid });
  } catch (error) {
    res.status(400).json({ error: 'User already exists or invalid data' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role } });
  } catch (error) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

// --- Complaint Routes ---
app.get('/api/complaints', authenticateToken, (req, res) => {
  const { status, category } = req.query;
  let query = `
    SELECT c.*, u.name as studentName, u.email as studentEmail 
    FROM complaints c 
    JOIN users u ON c.studentId = u.id
    WHERE 1=1
  `;
  const params = [];

  if (req.user.role === 'STUDENT') {
    query += ' AND c.studentId = ?';
    params.push(req.user.id);
  }

  if (status) {
    query += ' AND c.status = ?';
    params.push(status);
  }

  if (category) {
    query += ' AND c.category = ?';
    params.push(category);
  }

  query += ' ORDER BY c.createdAt DESC';

  try {
    const complaints = db.prepare(query).all(...params);
    // Format to match frontend expectations (include student object)
    const formatted = complaints.map(c => ({
      ...c,
      student: { name: c.studentName, email: c.studentEmail }
    }));
    res.json(formatted);
  } catch (error) {
    res.status(500).json({ error: 'Error fetching complaints' });
  }
});

app.post('/api/complaints', authenticateToken, (req, res) => {
  const { title, description, category, priority } = req.body;
  if (req.user.role !== 'STUDENT') return res.status(403).json({ error: 'Only students can submit complaints' });

  try {
    const stmt = db.prepare('INSERT INTO complaints (title, description, category, priority, studentId) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(title, description, category, priority, req.user.id);
    const complaint = db.prepare('SELECT * FROM complaints WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(complaint);
  } catch (error) {
    res.status(400).json({ error: 'Error creating complaint' });
  }
});

const { sendNotification } = require('./mailer');

app.patch('/api/complaints/:id', authenticateToken, isAdmin, async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  try {
    const stmt = db.prepare('UPDATE complaints SET status = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?');
    stmt.run(status, id);

    // Fetch complaint and student details for notification
    const complaint = db.prepare(`
      SELECT c.*, u.email as studentEmail, u.name as studentName 
      FROM complaints c 
      JOIN users u ON c.studentId = u.id 
      WHERE c.id = ?
    `).get(id);

    // Send notification (async)
    sendNotification(
      complaint.studentEmail,
      `HostelOps: Complaint Status Updated (#${id})`,
      `Hello ${complaint.studentName}, the status of your complaint "${complaint.title}" has been updated to "${status}".`
    );

    res.json(complaint);
  } catch (error) {
    res.status(400).json({ error: 'Error updating complaint' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
