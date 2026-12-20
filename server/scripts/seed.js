import { db, countCommodities } from "../src/db.js";

const demo = [
  ["Onion","Vegetables",2500],["Tomato","Vegetables",1800],["Potato","Vegetables",1600],
  ["Brinjal","Vegetables",2200],["Cabbage","Vegetables",1400],["Cauliflower","Vegetables",2600],
  ["Green Chilli","Vegetables",4200],["Okra","Vegetables",3000],["Carrot","Vegetables",2800],
  ["Cucumber","Vegetables",1700],["Soybean","Pulses & Oilseeds",4600],["Tur","Pulses & Oilseeds",7200],
  ["Gram","Pulses & Oilseeds",5400],["Groundnut","Pulses & Oilseeds",6100],["Wheat","Grains",2650],
  ["Rice","Grains",3400],["Maize","Grains",2250],["Jowar","Grains",3100],
  ["Bajra","Grains",2450],["Cotton","Cash Crops",7200],["Sugarcane","Cash Crops",350],
  ["Turmeric","Spices",12500],["Red Chilli","Spices",14500],["Garlic","Vegetables",8500],
  ["Lemon","Fruits",5200]
];

if (countCommodities() > 0) {
  console.log("Database already contains records. Seed skipped to avoid duplicate data.");
} else {
  const insert = db.prepare("INSERT INTO commodities (name, category, price, unit, market) VALUES (?, ?, ?, 'quintal', 'Main Market')");
  const seedMany = db.transaction(rows => rows.forEach(row => insert.run(...row)));
  seedMany(demo);
  console.log(`Seeded ${demo.length} demo commodities.`);
  console.log("These are illustrative prices, not official live market rates.");
}
db.close();
