import Database from "better-sqlite3";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dbPath = process.env.DB_PATH || path.resolve(here, "../mandiboard.sqlite");
export const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS commodities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL COLLATE NOCASE UNIQUE,
    category TEXT NOT NULL DEFAULT 'Other',
    price REAL NOT NULL CHECK(price >= 0),
    unit TEXT NOT NULL DEFAULT 'quintal',
    market TEXT NOT NULL DEFAULT 'Main Market',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

export function listPrices({ search = "", category = "" } = {}) {
  let sql = "SELECT * FROM commodities WHERE 1=1";
  const params = [];
  if (search) {
    sql += " AND (name LIKE ? OR market LIKE ?)";
    params.push(`%${search}%`, `%${search}%`);
  }
  if (category && category !== "All") {
    sql += " AND category = ?";
    params.push(category);
  }
  sql += " ORDER BY name COLLATE NOCASE";
  return db.prepare(sql).all(...params);
}

export function getCommodity(id) {
  return db.prepare("SELECT * FROM commodities WHERE id = ?").get(id);
}

export function updateCommodity(id, data) {
  const result = db.prepare(`
    UPDATE commodities
    SET name = ?, category = ?, price = ?, unit = ?, market = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(data.name, data.category, data.price, data.unit, data.market, id);
  return result.changes ? getCommodity(id) : null;
}

export function createCommodity(data) {
  const result = db.prepare(`
    INSERT INTO commodities (name, category, price, unit, market, updated_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'))
  `).run(data.name, data.category, data.price, data.unit, data.market);
  return getCommodity(result.lastInsertRowid);
}

export function deleteCommodity(id) {
  return db.prepare("DELETE FROM commodities WHERE id = ?").run(id).changes > 0;
}

export function countCommodities() {
  return db.prepare("SELECT COUNT(*) AS count FROM commodities").get().count;
}
