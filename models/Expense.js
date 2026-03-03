const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema({
    employeeId: {
        type: String,
        index: true
    },
    purpose: { type: String, },
    date: { type: Date, },
    km: { type: Number, },
    rateApplied: { type: Number,}, // The rate per KM at time of submission
    totalAmount: { type: Number, }, // Calculated as km * rateApplied
    outcome: { type: String },
    orderValue: { type: Number, default: 0 },
    upsellValue: { type: Number, default: 0 },
    remark: { type: String }
}, { timestamps: true });

module.exports = mongoose.model("Expense", expenseSchema);