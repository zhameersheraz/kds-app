// SQLite database setup + schema + initial seed.
// Uses better-sqlite3 (synchronous, fast, zero-config for a school project).

const path = require('path');
const crypto = require('crypto');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'data', 'kds.db');
const fs = require('fs');
const dir = path.dirname(DB_PATH);
if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// --- Schema ---------------------------------------------------------------
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    username      TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role          TEXT NOT NULL CHECK(role IN ('server','kitchen','admin')),
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS menu_items (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    category    TEXT NOT NULL,
    price       REAL NOT NULL,
    description TEXT,
    image       TEXT,
    available   INTEGER NOT NULL DEFAULT 1,
    created_at  TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS orders (
    id             TEXT PRIMARY KEY,
    table_number   TEXT NOT NULL,
    server_id      TEXT NOT NULL,
    server_name    TEXT NOT NULL,
    status         TEXT NOT NULL DEFAULT 'pending'
                    CHECK(status IN ('pending','preparing','ready','served','cancelled')),
    total          REAL NOT NULL,
    notes          TEXT,
    created_at     TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at     TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (server_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id           TEXT PRIMARY KEY,
    order_id     TEXT NOT NULL,
    menu_item_id TEXT,
    name         TEXT NOT NULL,
    qty          INTEGER NOT NULL,
    price        REAL NOT NULL,
    notes        TEXT,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_orders_status   ON orders(status);
  CREATE INDEX IF NOT EXISTS idx_orders_server   ON orders(server_id);
  CREATE INDEX IF NOT EXISTS idx_orders_table    ON orders(table_number);
  CREATE INDEX IF NOT EXISTS idx_items_order     ON order_items(order_id);
`);

// --- Schema migrations (self-healing on old DBs) ---------------------------
function migrate() {
  // v2: add `image` column to menu_items if missing
  const cols = db.prepare("PRAGMA table_info(menu_items)").all();
  const hasImage = cols.some((c) => c.name === 'image');
  if (!hasImage) {
    db.exec('ALTER TABLE menu_items ADD COLUMN image TEXT');
    console.log('[db] migration: added menu_items.image column');
  }
  // v2: replace old menu entirely if it predates this version. Detected by
  // presence of removed/renamed items (Apple Pie, Coffee, Bacon BBQ Burger).
  const oldMarkers = db.prepare(
    "SELECT COUNT(*) AS c FROM menu_items WHERE name IN ('Apple Pie','Coffee','Bacon BBQ Burger')"
  ).get().c;
  if (oldMarkers > 0) {
    db.exec('DELETE FROM menu_items');
    console.log('[db] migration: cleared legacy menu (Apple Pie / Coffee / Bacon removed)');
  }
}
migrate();

// --- Seed on first boot ---------------------------------------------------
// The server and kitchen accounts are printed in the README, so they are
// public knowledge to anyone who clones this repo. That is fine for them:
// those two roles are what a visitor is meant to try, and open signup hands
// them out anyway.
//
// The admin password is the one that actually matters. A published admin
// password on a publicly reachable app is not a demo feature, it is a login.
// In production the admin never gets the published password. It comes from
// KDS_ADMIN_PASSWORD, or it is generated once and printed to the deploy log.
//
// Set KDS_SEED_DEMO=false to skip seeding entirely and make your own
// accounts through a console or one-off script.
const isProd = process.env.NODE_ENV === 'production';
const SEED_DEMO = process.env.KDS_SEED_DEMO !== 'false';

function adminPassword() {
  if (!isProd) return { password: 'ZhamAdmin!2026-KDS', announce: false };
  if (process.env.KDS_ADMIN_PASSWORD) {
    return { password: process.env.KDS_ADMIN_PASSWORD, announce: false };
  }
  return { password: crypto.randomBytes(12).toString('base64url'), announce: true };
}

function seedIfEmpty() {
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  const menuCount = db.prepare('SELECT COUNT(*) AS c FROM menu_items').get().c;

  if (!SEED_DEMO && userCount === 0) {
    console.log('[db] demo seeding disabled (KDS_SEED_DEMO=false). No accounts created.');
  } else if (SEED_DEMO) {
    // Create any canonical account that is missing, but never touch a password
    // that already exists.
    //
    // The previous version compared the stored hash against the demo password
    // on every boot and overwrote it on any mismatch. That meant changing the
    // admin password was impossible: the next restart silently put the public
    // demo password back.
    const findById = db.prepare('SELECT * FROM users WHERE id = ?');
    const findByRole = db.prepare('SELECT * FROM users WHERE role = ? LIMIT 1');
    const insertUser = db.prepare('INSERT INTO users (id, name, username, password_hash, role) VALUES (?,?,?,?,?)');

    const rows = [
      { id: 'u_server', name: 'Sam',     username: 'server',  password: 'ServerPass!2026-KDS',  role: 'server'  },
      { id: 'u_kitch',  name: 'Kim',     username: 'kitchen', password: 'KitchenPass!2026-KDS', role: 'kitchen' }
    ];

    // The admin password is only ever generated when the admin row is
    // genuinely missing. An admin that already exists keeps its password, so
    // the generated one is never printed for an account that will not use it.
    if (!findById.get('u_admin') && !findByRole.get('admin')) {
      const admin = adminPassword();
      rows.unshift({ id: 'u_admin', name: 'zham', username: 'zham', password: admin.password, role: 'admin' });
      if (admin.announce) {
        console.log('[db] KDS_ADMIN_PASSWORD is not set. Admin account "zham" created with a one-time password:');
        console.log('[db]   ' + admin.password);
        console.log('[db] Sign in with it and change it. It is printed here and nowhere else.');
      }
    }

    const tx = db.transaction((list) => {
      for (const u of list) {
        if (findById.get(u.id) || findByRole.get(u.role)) continue;
        insertUser.run(u.id, u.name, u.username, bcrypt.hashSync(u.password, 10), u.role);
        console.log(`[db] ${u.role} account "${u.username}" created`);
      }
    });
    tx(rows);
  }

  if (menuCount === 0) {
    const insertItem = db.prepare(
      'INSERT INTO menu_items (id, name, category, price, description, image) VALUES (?,?,?,?,?,?)'
    );
    const seedMenu = [
      // Burgers
      { id: 'm1',  name: 'Classic Cheeseburger', category: 'Burgers', price: 220, description: 'Beef patty, cheddar, lettuce, tomato, house sauce',           image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=600&fit=crop&auto=format' },
      { id: 'm2',  name: 'Smokehouse Burger',   category: 'Burgers', price: 260, description: 'Beef patty, smoked cheese, grilled onion, BBQ glaze',          image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&h=600&fit=crop&auto=format' },
      { id: 'm3',  name: 'Mushroom Swiss',      category: 'Burgers', price: 245, description: 'Beef patty, sauteed mushroom, swiss, garlic aioli',            image: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&h=600&fit=crop&auto=format' },
      { id: 'm4',  name: 'Veggie Burger',       category: 'Burgers', price: 210, description: 'Black bean patty, avocado, sprouts, tomato',                    image: 'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?w=600&h=600&fit=crop&auto=format' },
      { id: 'm5',  name: 'Chicken Sandwich',    category: 'Burgers', price: 215, description: 'Grilled chicken breast, slaw, pickle, mustard mayo',            image: 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=600&h=600&fit=crop&auto=format' },
      // Sides
      { id: 'm6',  name: 'French Fries',        category: 'Sides',   price: 95,  description: 'Crispy, lightly salted',                                        image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&h=600&fit=crop&auto=format' },
      { id: 'm7',  name: 'Onion Rings',         category: 'Sides',   price: 110, description: 'Beer-battered, crunchy',                                        image: 'https://images.unsplash.com/photo-1639024471283-03518883512d?w=600&h=600&fit=crop&auto=format' },
      { id: 'm8',  name: 'Side Salad',          category: 'Sides',   price: 125, description: 'Mixed greens, tomato, vinaigrette',                             image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&h=600&fit=crop&auto=format' },
      { id: 'm9',  name: 'Sweet Potato Fries',  category: 'Sides',   price: 115, description: 'With chipotle mayo',                                            image: 'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?w=600&h=600&fit=crop&auto=format' },
      // Drinks
      { id: 'm10', name: 'Cola',                category: 'Drinks',  price: 65,  description: 'Ice-cold can',                                                  image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&h=600&fit=crop&auto=format' },
      { id: 'm11', name: 'Iced Tea',            category: 'Drinks',  price: 75,  description: 'House-brewed, sweet or unsweetened',                            image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=600&fit=crop&auto=format' },
      { id: 'm12', name: 'Lemonade',            category: 'Drinks',  price: 85,  description: 'Fresh-squeezed, with mint',                                     image: 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=600&h=600&fit=crop&auto=format' },
      { id: 'm13', name: 'Iced Coffee',         category: 'Drinks',  price: 95,  description: 'Cold brew over ice',                                            image: 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=600&h=600&fit=crop&auto=format' },
      // Desserts
      { id: 'm14', name: 'Chocolate Brownie',   category: 'Desserts',price: 140, description: 'Warm, fudge sauce, vanilla ice cream',                          image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&h=600&fit=crop&auto=format' },
      { id: 'm15', name: 'Cheesecake Slice',    category: 'Desserts',price: 160, description: 'New-York style, berry compote',                                 image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&h=600&fit=crop&auto=format' }
    ];
    const tx = db.transaction((rows) => {
      for (const m of rows) insertItem.run(m.id, m.name, m.category, m.price, m.description, m.image);
    });
    tx(seedMenu);
    console.log('[db] seeded menu items (15 across 4 categories) - default prices in PHP');
  } else {
    // Self-heal: if any of the new items are missing, insert them.
    // Also update image URLs for items that still have the old SVG key (e.g. "burger").
    const PHOTOS = {
      'm1':  'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&h=600&fit=crop&auto=format',
      'm2':  'https://images.unsplash.com/photo-1550547660-d9450f859349?w=600&h=600&fit=crop&auto=format',
      'm3':  'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=600&h=600&fit=crop&auto=format',
      'm4':  'https://images.unsplash.com/photo-1525059696034-4967a8e1dca2?w=600&h=600&fit=crop&auto=format',
      'm5':  'https://images.unsplash.com/photo-1606755962773-d324e0a13086?w=600&h=600&fit=crop&auto=format',
      'm6':  'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&h=600&fit=crop&auto=format',
      'm7':  'https://images.unsplash.com/photo-1639024471283-03518883512d?w=600&h=600&fit=crop&auto=format',
      'm8':  'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&h=600&fit=crop&auto=format',
      'm9':  'https://images.unsplash.com/photo-1518013431117-eb1465fa5752?w=600&h=600&fit=crop&auto=format',
      'm10': 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&h=600&fit=crop&auto=format',
      'm11': 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&h=600&fit=crop&auto=format',
      'm12': 'https://images.unsplash.com/photo-1621263764928-df1444c5e859?w=600&h=600&fit=crop&auto=format',
      'm13': 'https://images.unsplash.com/photo-1497935586351-b67a49e012bf?w=600&h=600&fit=crop&auto=format',
      'm14': 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&h=600&fit=crop&auto=format',
      'm15': 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=600&h=600&fit=crop&auto=format'
    };
    const updateImg = db.prepare('UPDATE menu_items SET image = ? WHERE id = ?');
    let updated = 0;
    for (const [id, url] of Object.entries(PHOTOS)) {
      const r = updateImg.run(url, id);
      if (r.changes > 0) updated++;
    }
    if (updated) console.log(`[db] menu migration: refreshed ${updated} image URL(s)`);
  }
}

seedIfEmpty();

module.exports = db;