import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  db, listPrices, getCommodity, updateCommodity,
  createCommodity, deleteCommodity, countCommodities
} from "./db.js";
import { validateCommodity } from "./validation.js";

const app = express();
const PORT = Number(process.env.PORT || 4000);
const ADMIN_KEY = process.env.ADMIN_KEY || "mandi-demo-2026";
const here = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(here, "../../public");

app.use(express.json({ limit: "100kb" }));
app.use(express.static(publicDir));

function requireAdmin(req, res, next) {
  const supplied = req.get("x-admin-key");
  if (!supplied || supplied !== ADMIN_KEY) {
    return res.status(401).json({ error: "Invalid or missing admin key." });
  }
  next();
}

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "MandiBoard API", database: "connected" });
});

app.get("/api/prices", (req, res) => {
  const rows = listPrices({
    search: String(req.query.search || "").slice(0, 80),
    category: String(req.query.category || "").slice(0, 40)
  });
  res.json({
    count: rows.length,
    updatedAt: rows.reduce((latest, row) => !latest || row.updated_at > latest ? row.updated_at : latest, null),
    prices: rows
  });
});

app.get("/api/categories", (_req, res) => {
  const categories = db.prepare("SELECT DISTINCT category FROM commodities ORDER BY category").all().map(x => x.category);
  res.json(categories);
});

app.post("/api/prices", requireAdmin, (req, res) => {
  const checked = validateCommodity(req.body);
  if (!checked.valid) return res.status(400).json({ error: checked.message });
  try {
    const item = createCommodity(checked.data);
    res.status(201).json({ message: "Commodity added successfully.", commodity: item });
  } catch (error) {
    if (String(error.code).includes("SQLITE_CONSTRAINT")) return res.status(409).json({ error: "A commodity with this name already exists." });
    res.status(500).json({ error: "Unable to add commodity." });
  }
});

app.put("/api/prices/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid commodity ID." });
  const checked = validateCommodity(req.body);
  if (!checked.valid) return res.status(400).json({ error: checked.message });
  try {
    const item = updateCommodity(id, checked.data);
    if (!item) return res.status(404).json({ error: "Commodity not found." });
    res.json({ message: "Price updated successfully.", commodity: item });
  } catch (error) {
    if (String(error.code).includes("SQLITE_CONSTRAINT")) return res.status(409).json({ error: "A commodity with this name already exists." });
    res.status(500).json({ error: "Unable to update commodity." });
  }
});

app.delete("/api/prices/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "Invalid commodity ID." });
  if (!deleteCommodity(id)) return res.status(404).json({ error: "Commodity not found." });
  res.json({ message: "Commodity deleted successfully." });
});

app.get("*", (_req, res) => res.sendFile(path.join(publicDir, "index.html")));

app.listen(PORT, () => {
  console.log(`MandiBoard running at http://localhost:${PORT}`);
  console.log(`API health: http://localhost:${PORT}/api/health`);
});
