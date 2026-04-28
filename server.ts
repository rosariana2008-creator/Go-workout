import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cors from 'cors';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const db = new Database('fitlife.db');
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'user',
    displayName TEXT,
    photoURL TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS workouts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    category TEXT,
    duration TEXT,
    calories TEXT,
    level TEXT,
    image TEXT,
    description TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS follows (
    followerId INTEGER,
    followingId INTEGER,
    PRIMARY KEY (followerId, followingId),
    FOREIGN KEY (followerId) REFERENCES users(id),
    FOREIGN KEY (followingId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER, -- User who receives it (null for broadcast)
    type TEXT, -- 'social', 'admin', 'system'
    title TEXT,
    message TEXT,
    isRead INTEGER DEFAULT 0,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS progress_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    content TEXT,
    type TEXT, -- 'weight', 'note', 'workout'
    value TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS nutrition (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    mealName TEXT,
    food TEXT,
    kcal INTEGER,
    protein INTEGER,
    carbs INTEGER,
    fat INTEGER,
    time TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id)
  );
`);

// Migration: Ensure new columns exist in users table if DB already existed
const tableInfo = db.prepare("PRAGMA table_info(users)").all();
const columns = tableInfo.map((c: any) => c.name);
if (!columns.includes('photoURL')) {
  db.exec("ALTER TABLE users ADD COLUMN photoURL TEXT");
}
if (!columns.includes('displayName')) {
  db.exec("ALTER TABLE users ADD COLUMN displayName TEXT");
}
if (!columns.includes('height')) {
  db.exec("ALTER TABLE users ADD COLUMN height REAL");
}
if (!columns.includes('weight')) {
  db.exec("ALTER TABLE users ADD COLUMN weight REAL");
}

// Add Admin if not exists
const adminEmail = 'admin@fitlife.com';
const existingAdmin = db.prepare('SELECT * FROM users WHERE email = ?').get(adminEmail);
if (!existingAdmin) {
  const hashedPassword = bcrypt.hashSync('password', 10);
  db.prepare('INSERT INTO users (email, password, role, displayName) VALUES (?, ?, ?, ?)').run(
    adminEmail,
    hashedPassword,
    'admin',
    'Admin FitLife'
  );
  console.log('Admin account created: admin@fitlife.com / password');
}

async function startServer() {
  const app = express();
  app.use(express.json());
  app.use(cors());

  // Middleware to verify JWT
  const authMiddleware = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No token' });
    try {
      const decoded: any = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  // AUTH ROUTES
  app.post('/api/auth/register', (req, res) => {
    const { email, password, displayName } = req.body;
    try {
      const hashedPassword = bcrypt.hashSync(password, 10);
      const role = email === 'admin@fitlife.com' ? 'admin' : 'user';
      const result = db.prepare('INSERT INTO users (email, password, role, displayName) VALUES (?, ?, ?, ?)').run(
        email, 
        hashedPassword, 
        role, 
        displayName || email.split('@')[0]
      );
      res.json({ success: true, id: result.lastInsertRowid });
    } catch (err: any) {
      res.status(400).json({ error: 'Email already exists' });
    }
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const user: any = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
    if (user && bcrypt.compareSync(password, user.password)) {
      const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET);
      res.json({ token, user: { id: user.id, email: user.email, role: user.role, displayName: user.displayName, photoURL: user.photoURL } });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  });

  app.get('/api/auth/me', authMiddleware, (req: any, res) => {
    const user: any = db.prepare('SELECT id, email, role, displayName, photoURL, height, weight FROM users WHERE id = ?').get(req.user.id);
    res.json(user);
  });

  app.post('/api/auth/profile', authMiddleware, (req: any, res) => {
    const { displayName, photoURL, height, weight } = req.body;
    try {
      db.prepare('UPDATE users SET displayName = ?, photoURL = ?, height = ?, weight = ? WHERE id = ?').run(
        displayName, photoURL, height, weight, req.user.id
      );
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: 'Gagal memperbarui profil' });
    }
  });

  // ADMIN USER MANAGEMENT
  app.get('/api/admin/users', authMiddleware, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const users = db.prepare('SELECT id, email, displayName, role, photoURL, createdAt FROM users').all();
    res.json(users);
  });

  app.delete('/api/admin/users/:id', authMiddleware, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // SOCIAL ROUTES
  app.get('/api/users', authMiddleware, (req: any, res) => {
    const users = db.prepare(`
      SELECT id, displayName, photoURL, 
      (SELECT COUNT(*) FROM follows WHERE followingId = users.id) as followersCount,
      (SELECT 1 FROM follows WHERE followerId = ? AND followingId = users.id) as isFollowing
      FROM users WHERE id != ?
    `).all(req.user.id, req.user.id);
    res.json(users);
  });

  app.post('/api/users/:id/follow', authMiddleware, (req: any, res) => {
    const targetId = req.params.id;
    const existing = db.prepare('SELECT * FROM follows WHERE followerId = ? AND followingId = ?').get(req.user.id, targetId);
    if (existing) {
      db.prepare('DELETE FROM follows WHERE followerId = ? AND followingId = ?').run(req.user.id, targetId);
      res.json({ following: false });
    } else {
      db.prepare('INSERT INTO follows (followerId, followingId) VALUES (?, ?)').run(req.user.id, targetId);
      // Create notification for target
      db.prepare('INSERT INTO notifications (userId, type, title, message) VALUES (?, ?, ?, ?)').run(
        targetId, 'social', 'Follower Baru', `Seseorang mulai mengikuti Anda!`
      );
      res.json({ following: true });
    }
  });

  // NOTIFICATION ROUTES
  app.get('/api/notifications', authMiddleware, (req: any, res) => {
    const notifications = db.prepare(`
      SELECT * FROM notifications 
      WHERE userId = ? OR userId IS NULL 
      ORDER BY createdAt DESC
    `).all(req.user.id);
    res.json(notifications);
  });

  app.post('/api/notifications/broadcast', authMiddleware, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const { title, message } = req.body;
    db.prepare('INSERT INTO notifications (userId, type, title, message) VALUES (NULL, ?, ?, ?)').run(
      'admin', title, message
    );
    res.json({ success: true });
  });

  // NUTRITION ROUTES
  app.get('/api/nutrition', authMiddleware, (req: any, res) => {
    const data = db.prepare('SELECT * FROM nutrition WHERE userId = ? ORDER BY createdAt DESC').all(req.user.id);
    res.json(data);
  });

  app.post('/api/nutrition', authMiddleware, (req: any, res) => {
    const { mealName, food, kcal, protein, carbs, fat, time } = req.body;
    const result = db.prepare('INSERT INTO nutrition (userId, mealName, food, kcal, protein, carbs, fat, time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(
      req.user.id, mealName, food, kcal, protein, carbs, fat, time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.delete('/api/nutrition/:id', authMiddleware, (req: any, res) => {
    db.prepare('DELETE FROM nutrition WHERE id = ? AND userId = ?').run(req.params.id, req.user.id);
    res.json({ success: true });
  });

  // PROGRESS ROUTES
  app.get('/api/progress', authMiddleware, (req: any, res) => {
    const progress = db.prepare('SELECT * FROM progress_notes WHERE userId = ? ORDER BY createdAt DESC').all(req.user.id);
    res.json(progress);
  });

  app.post('/api/progress', authMiddleware, (req: any, res) => {
    const { content, type, value } = req.body;
    const result = db.prepare('INSERT INTO progress_notes (userId, content, type, value) VALUES (?, ?, ?, ?)').run(
      req.user.id, content, type, value
    );
    res.json({ id: result.lastInsertRowid });
  });

  // WORKOUT ROUTES

  // WORKOUT ROUTES
  app.get('/api/workouts', (req, res) => {
    const workouts = db.prepare('SELECT * FROM workouts ORDER BY createdAt DESC').all();
    res.json(workouts);
  });

  app.post('/api/workouts', (req, res) => {
    const { title, category, duration, calories, level, image, description } = req.body;
    const result = db.prepare('INSERT INTO workouts (title, category, duration, calories, level, image, description) VALUES (?, ?, ?, ?, ?, ?, ?)').run(
      title, category, duration, calories, level, image, description
    );
    res.json({ id: result.lastInsertRowid });
  });

  app.delete('/api/workouts/:id', (req, res) => {
    db.prepare('DELETE FROM workouts WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = process.env.PORT || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
