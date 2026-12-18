const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// Категории
app.get('/categories', (req, res) => {
  try {
    const rows = db.prepare('SELECT * FROM categories ORDER BY id').all();
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.post('/categories', (req, res) => {
  try {
    const name = (req.body.name || '').trim();
    const type = req.body.type;

    if (!name || (type !== 'income' && type !== 'expense')) {
      return res.status(400).json({ error: 'Неверные данные категории' });
    }

    const info = db
      .prepare('INSERT INTO categories (name, type) VALUES (?, ?)')
      .run(name, type);

    const created = db.prepare('SELECT * FROM categories WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(created);
  } catch {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Операции с фильтрацией в SQL
app.get('/transactions', (req, res) => {
  try {
    let sql = `
      SELECT t.id, t.amount, t.category_id, t.date, t.comment, c.name AS category_name, c.type
      FROM transactions t
      JOIN categories c ON c.id = t.category_id
      WHERE 1=1
    `;
    const params = [];

    if (req.query.category_id) {
      sql += ' AND t.category_id = ?';
      params.push(Number(req.query.category_id));
    }
    if (req.query.type) {
      sql += ' AND c.type = ?';
      params.push(req.query.type);
    }
    if (req.query.from) {
      sql += ' AND t.date >= ?';
      params.push(req.query.from);
    }
    if (req.query.to) {
      sql += ' AND t.date <= ?';
      params.push(req.query.to);
    }

    sql += ' ORDER BY t.date DESC, t.id DESC';

    const rows = db.prepare(sql).all(...params);
    res.json(rows);
  } catch {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.post('/transactions', (req, res) => {
  try {
    const amount = Number(req.body.amount);
    const categoryId = Number(req.body.category_id);
    const date = (req.body.date || '').trim();
    const comment = (req.body.comment || '').trim();

    if (!amount || amount <= 0 || !categoryId || !date) {
      return res.status(400).json({ error: 'Заполните сумму (> 0), категорию и дату' });
    }

    const cat = db.prepare('SELECT id FROM categories WHERE id = ?').get(categoryId);
    if (!cat) {
      return res.status(400).json({ error: 'Категория не найдена' });
    }

    const info = db
      .prepare('INSERT INTO transactions (amount, category_id, date, comment) VALUES (?, ?, ?, ?)')
      .run(amount, categoryId, date, comment);

    const created = db
      .prepare(`
        SELECT t.id, t.amount, t.category_id, t.date, t.comment, c.name AS category_name, c.type
        FROM transactions t
        JOIN categories c ON c.id = t.category_id
        WHERE t.id = ?
      `)
      .get(info.lastInsertRowid);

    res.status(201).json(created);
  } catch {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.put('/transactions/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Некорректный id' });
    }

    const exists = db.prepare('SELECT id FROM transactions WHERE id = ?').get(id);
    if (!exists) {
      return res.status(404).json({ error: 'Операция не найдена' });
    }

    const amount = Number(req.body.amount);
    const categoryId = Number(req.body.category_id);
    const date = (req.body.date || '').trim();
    const comment = (req.body.comment || '').trim();

    if (!amount || amount <= 0 || !categoryId || !date) {
      return res.status(400).json({ error: 'Неверные данные операции' });
    }

    db.prepare(`
      UPDATE transactions
      SET amount = ?, category_id = ?, date = ?, comment = ?
      WHERE id = ?
    `).run(amount, categoryId, date, comment, id);

    const updated = db
      .prepare(`
        SELECT t.id, t.amount, t.category_id, t.date, t.comment, c.name AS category_name, c.type
        FROM transactions t
        JOIN categories c ON c.id = t.category_id
        WHERE t.id = ?
      `)
      .get(id);

    res.json(updated);
  } catch {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.delete('/transactions/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Некорректный id' });
    }

    const info = db.prepare('DELETE FROM transactions WHERE id = ?').run(id);
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Операция не найдена' });
    }

    res.json({ deleted: true, id });
  } catch {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
