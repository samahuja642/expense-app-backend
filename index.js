const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());


app.get('/api/users', (req, res) => {
  const users = db.prepare('SELECT * FROM users').all();
  res.json(users);
});


app.get('/api/categories', (req, res) => {
  const categories = db.prepare('SELECT * FROM categories').all();
  res.json(categories);
});


app.get('/api/expenses', (req, res) => {
  const { userId, month } = req.query;
  if (!userId || !month) return res.status(400).json({ error: 'userId and month required' });

  const expenses = db.prepare(`
    SELECT e.*, c.name as category_name, c.color
    FROM expenses e
    JOIN categories c ON e.category_id = c.id
    WHERE e.user_id = ? AND strftime('%Y-%m', e.date) = ?
    ORDER BY e.date DESC
  `).all(userId, month);

  res.json(expenses);
});


app.post('/api/expenses', (req, res) => {
  const { userId, categoryId, amount, description, date } = req.body;
  if (!userId || !categoryId || !amount || !date) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const id = uuidv4();
  db.prepare(`
    INSERT INTO expenses (id, user_id, category_id, amount, description, date)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, userId, categoryId, amount, description || '', date);

  res.json({ success: true, id });
});


app.delete('/api/expenses/:id', (req, res) => {
  db.prepare('DELETE FROM expenses WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});


app.get('/api/summary', (req, res) => {
  const { userId, month } = req.query;
  if (!userId || !month) return res.status(400).json({ error: 'userId and month required' });

  const categories = db.prepare('SELECT * FROM categories').all();

  const spent = db.prepare(`
    SELECT category_id, SUM(amount) as total
    FROM expenses
    WHERE user_id = ? AND strftime('%Y-%m', date) = ?
    GROUP BY category_id
  `).all(userId, month);

  const spentMap = {};
  for (const s of spent) spentMap[s.category_id] = s.total;

  const totalSpent = Object.values(spentMap).reduce((sum, v) => sum + v, 0);

  const breakdown = categories.map(c => ({
    categoryId: c.id,
    categoryName: c.name,
    color: c.color,
    spent: spentMap[c.id] || 0,
  }));

  res.json({ totalSpent, breakdown });
});

const PORT = 3001;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
