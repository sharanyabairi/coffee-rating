const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;
const dbPath = path.join(__dirname, 'coffee-rating.db');
const db = new Database(dbPath);

const seedCoffees = [
  {
    name: 'Ethiopian Yirgacheffe',
    description: 'Bright, floral, and citrus-forward with a clean finish.',
    votes: 125,
  },
  {
    name: 'Sumatra Mandheling',
    description: 'Earthy, full-bodied, and smooth with low acidity.',
    votes: 150,
  },
  {
    name: 'Cold Brew Nitro',
    description: 'Velvety texture, soft sweetness, and a creamy pour.',
    votes: 120,
  },
  {
    name: 'Vanilla Latte',
    description: 'Comforting vanilla notes with a silky espresso base.',
    votes: 125,
  },
  {
    name: 'Mexican Chiapas',
    description: 'Balanced chocolate and spice with a lively finish.',
    votes: 120,
  },
  {
    name: 'Cold Brew',
    description: 'Bold, smooth, and refreshing over ice.',
    votes: 50,
  },
  {
    name: 'Pavaator',
    description: 'A bold house blend built for daily ritual.',
    votes: 70,
  },
];

db.exec(`
  CREATE TABLE IF NOT EXISTS coffees (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    votes INTEGER NOT NULL DEFAULT 0
  );
`);

const itemCount = db.prepare('SELECT COUNT(*) AS count FROM coffees').get().count;
if (itemCount === 0) {
  const insert = db.prepare(
    'INSERT INTO coffees (name, description, votes) VALUES (@name, @description, @votes)'
  );
  const insertMany = db.transaction((items) => {
    for (const item of items) {
      insert.run(item);
    }
  });
  insertMany(seedCoffees);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/coffees', (request, response) => {
  const coffees = db
    .prepare('SELECT id, name, description, votes FROM coffees ORDER BY id')
    .all();

  response.json(coffees);
});

app.post('/api/coffees/:id/vote', (request, response) => {
  const coffeeId = Number(request.params.id);

  if (!Number.isInteger(coffeeId)) {
    response.status(400).json({ error: 'Invalid coffee id.' });
    return;
  }

  const update = db.prepare('UPDATE coffees SET votes = votes + 1 WHERE id = ?');
  const result = update.run(coffeeId);

  if (result.changes === 0) {
    response.status(404).json({ error: 'Coffee not found.' });
    return;
  }

  const coffee = db
    .prepare('SELECT id, name, description, votes FROM coffees WHERE id = ?')
    .get(coffeeId);

  response.json(coffee);
});

app.listen(port, () => {
  console.log(`Coffee Rating app listening on http://localhost:${port}`);
});
