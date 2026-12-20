import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { db } from "../src/db.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const outputDir = path.resolve(here, "../../public/data");
fs.mkdirSync(outputDir, { recursive: true });
const prices = db.prepare("SELECT id, name, category, price, unit, market, updated_at FROM commodities ORDER BY name").all();
const payload = {
  generatedAt: new Date().toISOString(),
  notice: "Demo snapshot. Confirm rates with the official market source.",
  count: prices.length,
  prices
};
fs.writeFileSync(path.join(outputDir, "prices.json"), JSON.stringify(payload, null, 2));
console.log(`Published ${prices.length} records to public/data/prices.json`);
db.close();
