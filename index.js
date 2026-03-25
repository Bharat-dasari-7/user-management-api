const express = require('express');
const sqlite3 = require('sqlite3').verbose();

const app = express();
app.use(express.json());



app.get('/', (req, res) => {
  res.send('Server is working 🚀');
});

app.listen(3000, () => {
  console.log('Server running on port 3000');
});



const db = new sqlite3.Database('./users.db', (err) => {
  if (err) {
    console.error(err.message);
  } else {
    console.log('Connected to SQLite database');
  }
});

db.run(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    age INTEGER
  )
`);






app.post('/users', (req, res) => {
  const { name, email, age } = req.body;
  if (!name || !email || !age) {
    return res.status(400).send("All fields are required");
  }

  const query = `INSERT INTO users (name, email, age) VALUES (?, ?, ?)`;

  db.run(query, [name, email, age], function (err) {
    if (err) {
      return res.status(500).send(err.message);
    }

    res.status(201).json({
      id: this.lastID,
      name,
      email,
      age
    });
  });
});







app.get('/users', (req, res) => {
  const { search, sort = 'id', order = 'ASC' } = req.query;

  let query = `SELECT * FROM users`;

  // Search by name
  if (search) {
    query += ` WHERE name LIKE '%${search}%'`;
  }

  // Sorting
  query += ` ORDER BY ${sort} ${order}`;

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).send(err.message);
    }

    res.json(rows);
  });
});






app.get('/users/:id', (req, res) => {
  const id = req.params.id;

  const query = `SELECT * FROM users WHERE id = ?`;

  db.get(query, [id], (err, row) => {
    if (err) {
      return res.status(500).send(err.message);
    }

    if (!row) {
      return res.status(404).send("User not found");
    }

    res.json(row);
  });
});






app.put('/users/:id', (req, res) => {
  const id = req.params.id;
  const { name, email, age } = req.body;

  if (!name || !email || !age) {
    return res.status(400).send("All fields are required");
  }

  const query = `
    UPDATE users 
    SET name = ?, email = ?, age = ?
    WHERE id = ?
  `;

  db.run(query, [name, email, age, id], function (err) {
    if (err) {
      return res.status(500).send(err.message);
    }

    if (this.changes === 0) {
      return res.status(404).send("User not found");
    }

    res.send("User updated successfully");
  });
});








app.delete('/users/:id', (req, res) => {
  const id = req.params.id;

  const query = `DELETE FROM users WHERE id = ?`;

  db.run(query, [id], function (err) {
    if (err) {
      return res.status(500).send(err.message);
    }

    if (this.changes === 0) {
      return res.status(404).send("User not found");
    }

    res.send("User deleted successfully");
  });
});