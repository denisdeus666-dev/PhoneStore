import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Database from 'better-sqlite3';

const app = express();
const port = Number(process.env.PORT || 3001);
const jwtSecret = process.env.AUGDEN_JWT_SECRET || 'change-this-secret-before-public-hosting';

app.use(cors({ origin: process.env.CORS_ORIGIN || true }));
app.use(express.json({ limit: '1mb' }));

const db = new Database('augden.db');
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    telephone TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    brand TEXT NOT NULL,
    series TEXT,
    model TEXT,
    price INTEGER,
    stock INTEGER NOT NULL DEFAULT 0,
    image TEXT,
    storage TEXT,
    condition TEXT NOT NULL DEFAULT 'New'
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER REFERENCES customers(id),
    customer_name TEXT NOT NULL,
    telephone TEXT NOT NULL,
    email TEXT,
    district TEXT NOT NULL,
    address TEXT NOT NULL,
    payment_method TEXT NOT NULL,
    payment_status TEXT NOT NULL DEFAULT 'Pending',
    payment_reference TEXT,
    items TEXT NOT NULL,
    total INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'New',
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

const orderColumns = db.prepare('PRAGMA table_info(orders)').all();
if (!orderColumns.some((column) => column.name === 'customer_id')) {
  db.exec('ALTER TABLE orders ADD COLUMN customer_id INTEGER REFERENCES customers(id)');
}

const seedAdminUsername = process.env.ADMIN_USERNAME || 'augdenadmin';
const seedAdminPassword = process.env.ADMIN_PASSWORD || 'AugDen@2026';
const existingAdmin = db.prepare('SELECT id FROM users WHERE username = ?').get(seedAdminUsername);
if (!existingAdmin) {
  db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)').run(
    seedAdminUsername,
    bcrypt.hashSync(seedAdminPassword, 12),
    'admin'
  );
}

const productCount = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
if (productCount === 0) {
  const insertProduct = db.prepare(`INSERT INTO products
    (id, name, brand, series, model, price, stock, image, storage, condition)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  const catalogue = (
    await import('./src/data/products.js')
  ).default;

  const seedProducts = db.transaction((items) => {
    for (const item of items) {
      insertProduct.run(
        item.id,
        item.name,
        item.brand,
        item.series || null,
        item.model || null,
        item.price ?? null,
        item.stock ?? 0,
        item.image || null,
        item.storage || null,
        item.condition || 'New'
      );
    }
  });

  seedProducts(catalogue);
}

function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';

  if (!token) return res.status(401).json({ error: 'Administrator login required.' });

  try {
    req.admin = jwt.verify(token, jwtSecret);
    next();
  } catch {
    res.status(401).json({ error: 'Your administrator session has expired.' });
  }
}

function customerAuthRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';

  if (!token) return res.status(401).json({ error: 'Sign in to your customer account to continue.' });

  try {
    const payload = jwt.verify(token, jwtSecret);
    if (payload.role !== 'customer') return res.status(403).json({ error: 'Customer account required.' });
    req.customer = db.prepare('SELECT id, full_name, telephone, email FROM customers WHERE id = ?').get(payload.sub);
    if (!req.customer) return res.status(401).json({ error: 'Customer account not found.' });
    next();
  } catch {
    res.status(401).json({ error: 'Your customer session has expired. Please sign in again.' });
  }
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'AugDen Phones API' });
});

app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);

  if (!user || !bcrypt.compareSync(password || '', user.password_hash)) {
    return res.status(401).json({ error: 'Incorrect administrator username or password.' });
  }

  const token = jwt.sign(
    { sub: user.id, username: user.username, role: user.role },
    jwtSecret,
    { expiresIn: '12h' }
  );

  res.json({ token, username: user.username });
});

app.post('/api/customers/register', (req, res) => {
  const fullName = String(req.body.fullName || '').trim();
  const telephone = String(req.body.telephone || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');

  if (!fullName || !/^((\+256|0)[0-9]{9})$/.test(telephone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8) {
    return res.status(400).json({ error: 'Enter your name, a valid Ugandan phone number and email, and a password of at least 8 characters.' });
  }

  try {
    const result = db.prepare('INSERT INTO customers (full_name, telephone, email, password_hash) VALUES (?, ?, ?, ?)').run(
      fullName,
      telephone,
      email,
      bcrypt.hashSync(password, 12)
    );
    const customer = { id: result.lastInsertRowid, fullName, telephone, email };
    const token = jwt.sign({ sub: customer.id, role: 'customer' }, jwtSecret, { expiresIn: '30d' });
    res.status(201).json({ token, customer });
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'An account already uses that email or phone number. Sign in instead.' });
    }
    throw error;
  }
});

app.post('/api/customers/login', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const customer = db.prepare('SELECT * FROM customers WHERE email = ?').get(email);

  if (!customer || !bcrypt.compareSync(password, customer.password_hash)) {
    return res.status(401).json({ error: 'Incorrect email or password.' });
  }

  const profile = {
    id: customer.id,
    fullName: customer.full_name,
    telephone: customer.telephone,
    email: customer.email
  };
  const token = jwt.sign({ sub: customer.id, role: 'customer' }, jwtSecret, { expiresIn: '30d' });
  res.json({ token, customer: profile });
});

app.get('/api/customers/me', customerAuthRequired, (req, res) => {
  res.json(req.customer);
});

app.get('/api/products', (req, res) => {
  res.json(db.prepare('SELECT * FROM products ORDER BY id').all().map((p) => ({
    ...p,
    price: p.price === null ? null : Number(p.price),
    stock: Number(p.stock)
  })));
});

app.put('/api/admin/products/:id', authRequired, (req, res) => {
  const id = Number(req.params.id);
  const p = req.body;

  if (!p.name || !p.brand) {
    return res.status(400).json({ error: 'Product name and brand are required.' });
  }

  if (p.price !== null && p.price !== '' && (!Number.isFinite(Number(p.price)) || Number(p.price) <= 0)) {
    return res.status(400).json({ error: 'Enter a valid selling price or leave it blank.' });
  }

  db.prepare(`UPDATE products SET
    name = ?, brand = ?, series = ?, model = ?, price = ?, stock = ?, image = ?, storage = ?, condition = ?
    WHERE id = ?`).run(
      p.name,
      p.brand,
      p.series || null,
      p.model || null,
      p.price === '' || p.price === null ? null : Number(p.price),
      Number.isInteger(Number(p.stock)) ? Number(p.stock) : 0,
      p.image || null,
      p.storage || null,
      p.condition || 'New',
      id
    );

  res.json(db.prepare('SELECT * FROM products WHERE id = ?').get(id));
});

app.post('/api/admin/products', authRequired, (req, res) => {
  const p = req.body;
  if (!p.name || !p.brand) return res.status(400).json({ error: 'Product name and brand are required.' });

  const result = db.prepare(`INSERT INTO products
    (name, brand, series, model, price, stock, image, storage, condition)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      p.name,
      p.brand,
      p.series || null,
      p.model || null,
      p.price === '' || p.price == null ? null : Number(p.price),
      Number.isInteger(Number(p.stock)) ? Number(p.stock) : 0,
      p.image || null,
      p.storage || null,
      p.condition || 'New'
    );

  res.status(201).json(db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid));
});

app.delete('/api/admin/products/:id', authRequired, (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(Number(req.params.id));
  res.status(204).send();
});

app.post('/api/orders', customerAuthRequired, (req, res) => {
  const o = req.body;
  if (!o.district || !o.address || !Array.isArray(o.items) || o.items.length === 0) {
    return res.status(400).json({ error: 'Complete the customer, delivery and cart information.' });
  }

  const hasUnpriced = o.items.some((item) => item.price == null);
  if (hasUnpriced) {
    return res.status(400).json({ error: 'One or more phones do not have an approved selling price.' });
  }

  const total = o.items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
  const paymentMethod = o.paymentMethod || 'Cash on Delivery';
  const paymentStatus = paymentMethod === 'Mobile Money'
    ? 'Awaiting Mobile Money Confirmation'
    : 'Pay on Delivery';

  const reference = `ADP-${Date.now().toString().slice(-8)}`;
  const result = db.prepare(`INSERT INTO orders
    (customer_id, customer_name, telephone, email, district, address, payment_method, payment_status, payment_reference, items, total)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      req.customer.id,
      req.customer.full_name,
      req.customer.telephone,
      req.customer.email,
      o.district,
      o.address,
      paymentMethod,
      paymentStatus,
      reference,
      JSON.stringify(o.items),
      total
    );

  res.status(201).json({
    id: result.lastInsertRowid,
    reference,
    total,
    paymentStatus,
    message: 'Order saved successfully. AugDen Phones will contact you.'
  });
});

app.get('/api/admin/orders', authRequired, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC').all();
  res.json(orders.map((order) => ({
    ...order,
    items: JSON.parse(order.items)
  })));
});

app.listen(port, () => {
  console.log(`AugDen Phones API listening on http://127.0.0.1:${port}`);
});
