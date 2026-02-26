require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const MONGO_URI = "mongodb://localhost:27017/spendwise";

// ─── SCHEMAS ────────────────────────────────────────────────────────────────

const userSchema = new mongoose.Schema({
  fullName: String,
  email: String,
  password: String,
  profileImageUrl: String,
  role: { type: String, default: "user" },
}, { timestamps: true });

const incomeSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  icon: String,
  source: String,
  amount: Number,
  date: Date,
}, { timestamps: true });

const expenseSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  icon: String,
  category: String,
  amount: Number,
  date: Date,
}, { timestamps: true });

const User = mongoose.model("User", userSchema);
const Income = mongoose.model("Income", incomeSchema);
const Expense = mongoose.model("Expense", expenseSchema);

// ─── ICONS ──────────────────────────────────────────────────────────────────

const icons = {
  salary:        "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f4b0.png",
  freelance:     "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f4bb.png",
  gift:          "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f381.png",
  investment:    "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f4c8.png",
  bonus:         "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f3e6.png",
  scholarship:   "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f393.png",
  rent:          "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f3e0.png",
  groceries:     "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f6d2.png",
  health:        "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f48a.png",
  transport:     "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f6f3.png",
  food:          "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f354.png",
  entertainment: "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f4fa.png",
  shopping:      "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f457.png",
  education:     "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f4da.png",
  bills:         "https://cdn.jsdelivr.net/npm/emoji-datasource-apple/img/apple/64/1f4cb.png",
};

// ─── SEED ───────────────────────────────────────────────────────────────────

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log("✅ Konekcija na MongoDB uspješna!");

  // Provjeri da Merisa već ne postoji
  const merisaExists = await User.findOne({ email: "merisa@test.com" });
  if (merisaExists) {
    console.log("⚠️  Merisa već postoji u bazi, preskačemo kreiranje korisnika.");
    await mongoose.disconnect();
    process.exit(0);
  }

  // Uzmi Maju iz baze
  let maja = await User.findOne({ email: "maja@test.com" });
  if (!maja) {
    const hashedPassword = await bcrypt.hash("test123", 10);
    maja = await User.create({
      fullName: "Munevera",
      email: "maja@test.com",
      password: hashedPassword,
      profileImageUrl: "https://www.appleone.rs/en/apple/red-top",
      role: "admin",
    });
    console.log("👤 Maja kreirana.");
  } else {
    console.log("👤 Maja već postoji, koristimo postojeći nalog.");
  }

  // Kreiraj Merisu
  const hashedPassword = await bcrypt.hash("test123", 10);
  const merisa = await User.create({
    fullName: "Merisa",
    email: "merisa@test.com",
    password: hashedPassword,
    profileImageUrl: "https://ui-avatars.com/api/?name=Merisa&background=random",
    role: "user",
  });
  console.log("👤 Merisa kreirana.");

  // ─── MAJA INCOME ────────────────────────────────────────────────────────
  await Income.insertMany([
    { userId: maja._id, icon: icons.salary,      source: "Salary",     amount: 2500, date: new Date("2025-10-01") },
    { userId: maja._id, icon: icons.freelance,   source: "Freelance",  amount: 800,  date: new Date("2025-10-10") },
    { userId: maja._id, icon: icons.investment,  source: "Investment", amount: 430,  date: new Date("2025-10-20") },
    { userId: maja._id, icon: icons.salary,      source: "Salary",     amount: 2500, date: new Date("2025-11-01") },
    { userId: maja._id, icon: icons.freelance,   source: "Freelance",  amount: 950,  date: new Date("2025-11-12") },
    { userId: maja._id, icon: icons.bonus,       source: "Bonus",      amount: 300,  date: new Date("2025-11-20") },
    { userId: maja._id, icon: icons.gift,        source: "Gift",       amount: 150,  date: new Date("2025-11-25") },
    { userId: maja._id, icon: icons.salary,      source: "Salary",     amount: 2500, date: new Date("2025-12-01") },
    { userId: maja._id, icon: icons.freelance,   source: "Freelance",  amount: 1100, date: new Date("2025-12-08") },
    { userId: maja._id, icon: icons.scholarship, source: "Scholarship",amount: 200,  date: new Date("2025-12-15") },
    { userId: maja._id, icon: icons.salary,      source: "Salary",     amount: 2500, date: new Date("2026-01-01") },
    { userId: maja._id, icon: icons.freelance,   source: "Freelance",  amount: 700,  date: new Date("2026-01-10") },
    { userId: maja._id, icon: icons.investment,  source: "Investment", amount: 560,  date: new Date("2026-01-18") },
    { userId: maja._id, icon: icons.bonus,       source: "Bonus",      amount: 400,  date: new Date("2026-01-25") },
    { userId: maja._id, icon: icons.salary,      source: "Salary",     amount: 2500, date: new Date("2026-02-01") },
    { userId: maja._id, icon: icons.freelance,   source: "Freelance",  amount: 850,  date: new Date("2026-02-10") },
    { userId: maja._id, icon: icons.gift,        source: "Gift",       amount: 200,  date: new Date("2026-02-14") },
  ]);
  console.log("💰 Maja income dodat.");

  // ─── MAJA EXPENSE ───────────────────────────────────────────────────────
  await Expense.insertMany([
    { userId: maja._id, icon: icons.rent,          category: "Rent",          amount: 700, date: new Date("2025-10-02") },
    { userId: maja._id, icon: icons.groceries,     category: "Groceries",     amount: 180, date: new Date("2025-10-05") },
    { userId: maja._id, icon: icons.transport,     category: "Transport",     amount: 60,  date: new Date("2025-10-08") },
    { userId: maja._id, icon: icons.food,          category: "Food",          amount: 120, date: new Date("2025-10-14") },
    { userId: maja._id, icon: icons.entertainment, category: "Entertainment", amount: 90,  date: new Date("2025-10-20") },
    { userId: maja._id, icon: icons.shopping,      category: "Shopping",      amount: 250, date: new Date("2025-10-25") },
    { userId: maja._id, icon: icons.rent,          category: "Rent",          amount: 700, date: new Date("2025-11-02") },
    { userId: maja._id, icon: icons.groceries,     category: "Groceries",     amount: 200, date: new Date("2025-11-06") },
    { userId: maja._id, icon: icons.health,        category: "Health",        amount: 90,  date: new Date("2025-11-10") },
    { userId: maja._id, icon: icons.bills,         category: "Bills",         amount: 110, date: new Date("2025-11-15") },
    { userId: maja._id, icon: icons.food,          category: "Food",          amount: 95,  date: new Date("2025-11-20") },
    { userId: maja._id, icon: icons.education,     category: "Education",     amount: 200, date: new Date("2025-11-25") },
    { userId: maja._id, icon: icons.rent,          category: "Rent",          amount: 700, date: new Date("2025-12-02") },
    { userId: maja._id, icon: icons.groceries,     category: "Groceries",     amount: 220, date: new Date("2025-12-05") },
    { userId: maja._id, icon: icons.shopping,      category: "Shopping",      amount: 380, date: new Date("2025-12-15") },
    { userId: maja._id, icon: icons.entertainment, category: "Entertainment", amount: 130, date: new Date("2025-12-22") },
    { userId: maja._id, icon: icons.rent,          category: "Rent",          amount: 700, date: new Date("2026-01-02") },
    { userId: maja._id, icon: icons.groceries,     category: "Groceries",     amount: 190, date: new Date("2026-01-06") },
    { userId: maja._id, icon: icons.health,        category: "Health",        amount: 75,  date: new Date("2026-01-10") },
    { userId: maja._id, icon: icons.transport,     category: "Transport",     amount: 55,  date: new Date("2026-01-14") },
    { userId: maja._id, icon: icons.food,          category: "Food",          amount: 110, date: new Date("2026-01-18") },
    { userId: maja._id, icon: icons.bills,         category: "Bills",         amount: 95,  date: new Date("2026-01-22") },
    { userId: maja._id, icon: icons.rent,          category: "Rent",          amount: 700, date: new Date("2026-02-02") },
    { userId: maja._id, icon: icons.groceries,     category: "Groceries",     amount: 210, date: new Date("2026-02-06") },
    { userId: maja._id, icon: icons.shopping,      category: "Shopping",      amount: 340, date: new Date("2026-02-14") },
    { userId: maja._id, icon: icons.education,     category: "Education",     amount: 200, date: new Date("2026-02-18") },
  ]);
  console.log("💸 Maja expense dodat.");

  // ─── MERISA INCOME ──────────────────────────────────────────────────────
  await Income.insertMany([
    { userId: merisa._id, icon: icons.salary,      source: "Salary",     amount: 1800, date: new Date("2025-11-01") },
    { userId: merisa._id, icon: icons.scholarship, source: "Scholarship",amount: 400,  date: new Date("2025-11-15") },
    { userId: merisa._id, icon: icons.salary,      source: "Salary",     amount: 1800, date: new Date("2025-12-01") },
    { userId: merisa._id, icon: icons.freelance,   source: "Freelance",  amount: 350,  date: new Date("2025-12-10") },
    { userId: merisa._id, icon: icons.gift,        source: "Gift",       amount: 100,  date: new Date("2025-12-25") },
    { userId: merisa._id, icon: icons.salary,      source: "Salary",     amount: 1800, date: new Date("2026-01-01") },
    { userId: merisa._id, icon: icons.scholarship, source: "Scholarship",amount: 400,  date: new Date("2026-01-15") },
    { userId: merisa._id, icon: icons.salary,      source: "Salary",     amount: 1800, date: new Date("2026-02-01") },
    { userId: merisa._id, icon: icons.freelance,   source: "Freelance",  amount: 500,  date: new Date("2026-02-10") },
    { userId: merisa._id, icon: icons.bonus,       source: "Bonus",      amount: 250,  date: new Date("2026-02-20") },
  ]);
  console.log("💰 Merisa income dodat.");

  // ─── MERISA EXPENSE ─────────────────────────────────────────────────────
  await Expense.insertMany([
    { userId: merisa._id, icon: icons.rent,          category: "Rent",          amount: 550, date: new Date("2025-11-03") },
    { userId: merisa._id, icon: icons.groceries,     category: "Groceries",     amount: 130, date: new Date("2025-11-07") },
    { userId: merisa._id, icon: icons.food,          category: "Food",          amount: 80,  date: new Date("2025-11-14") },
    { userId: merisa._id, icon: icons.transport,     category: "Transport",     amount: 40,  date: new Date("2025-11-20") },
    { userId: merisa._id, icon: icons.rent,          category: "Rent",          amount: 550, date: new Date("2025-12-03") },
    { userId: merisa._id, icon: icons.groceries,     category: "Groceries",     amount: 150, date: new Date("2025-12-07") },
    { userId: merisa._id, icon: icons.shopping,      category: "Shopping",      amount: 220, date: new Date("2025-12-20") },
    { userId: merisa._id, icon: icons.entertainment, category: "Entertainment", amount: 70,  date: new Date("2025-12-28") },
    { userId: merisa._id, icon: icons.rent,          category: "Rent",          amount: 550, date: new Date("2026-01-03") },
    { userId: merisa._id, icon: icons.groceries,     category: "Groceries",     amount: 140, date: new Date("2026-01-08") },
    { userId: merisa._id, icon: icons.health,        category: "Health",        amount: 60,  date: new Date("2026-01-12") },
    { userId: merisa._id, icon: icons.bills,         category: "Bills",         amount: 80,  date: new Date("2026-01-18") },
    { userId: merisa._id, icon: icons.food,          category: "Food",          amount: 90,  date: new Date("2026-01-25") },
    { userId: merisa._id, icon: icons.rent,          category: "Rent",          amount: 550, date: new Date("2026-02-03") },
    { userId: merisa._id, icon: icons.groceries,     category: "Groceries",     amount: 160, date: new Date("2026-02-07") },
    { userId: merisa._id, icon: icons.entertainment, category: "Entertainment", amount: 55,  date: new Date("2026-02-12") },
    { userId: merisa._id, icon: icons.health,        category: "Health",        amount: 45,  date: new Date("2026-02-18") },
    { userId: merisa._id, icon: icons.shopping,      category: "Shopping",      amount: 180, date: new Date("2026-02-22") },
  ]);
  console.log("💸 Merisa expense dodat.");

  console.log("\n🎉 Seed završen! Baza je puna podataka.");
  console.log("📧 Maja login:   maja@test.com   / test123  (admin)");
  console.log("📧 Merisa login: merisa@test.com / test123  (user)");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Greška:", err);
  process.exit(1);
});