const mongoose = require("mongoose");

const ExpenseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    icon: { type: String, required: true },
    category: { type: String, required: true, trim: true }, // Ovde je "category" umesto "source"
    amount: { type: Number, required: true },
    date: { type: Date, required: true },
  },
  { timestamps: true }
); // <--- OVO DODAJEMO

module.exports = mongoose.model("Expense", ExpenseSchema);
