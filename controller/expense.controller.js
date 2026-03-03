const Expense = require("../models/Expense");
const GlobalSetting = require("../models/GlobalSetting");
const mongoose = require("mongoose");


// ➕ Add a new expense
exports.addExpense = async (req, res) => {
    try {
        const {
            employeeId, purpose, date, km,
            outcome, orderValue, upsellValue, remark
        } = req.body;

        if (!employeeId || !purpose || !date || !km) {
            return res.status(400).json({
                success: false,
                message: "Required fields missing: employeeId, purpose, date, km"
            });
        }

        // 🔍 Fetch Current KM Rate
        let rateSetting = await GlobalSetting.findOne({ key: "kmRate" });
        let currentRate = rateSetting ? Number(rateSetting.value) : 10;

        const rateApplied = currentRate;
        const totalAmount = (Number(km) * rateApplied).toFixed(2);

        const newExpense = new Expense({
            employeeId,
            purpose,
            date: new Date(date),
            km: Number(km),
            rateApplied,
            totalAmount: Number(totalAmount),
            outcome,
            orderValue: Number(orderValue) || 0,
            upsellValue: Number(upsellValue) || 0,
            remark
        });

        await newExpense.save();

        res.status(201).json({
            success: true,
            message: "Expense recorded successfully",
            expense: newExpense
        });
    } catch (error) {
        console.error("Add expense error:", error);
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message
        });
    }
};

// 📋 Get my expenses
exports.getMyExpenses = async (req, res) => {
    try {
        const { employeeId } = req.query;

        if (!employeeId) {
            return res.status(400).json({
                success: false,
                message: "employeeId is required"
            });
        }

        const expenses = await Expense.find({ employeeId }).sort({ date: -1 });

        res.status(200).json({
            success: true,
            data: expenses
        });
    } catch (error) {
        console.error("Get my expenses error:", error);
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message
        });
    }
};

// 📊 Get all expenses of specific client
exports.getAllExpenses = async (req, res) => {
  try {
    const { clientId } = req.params;

    // 🔴 Validate clientId
    if (!mongoose.Types.ObjectId.isValid(clientId)) {
      return res.status(400).json({
        message: "Invalid clientId"
      });
    }

    const expenses = await Expense.aggregate([
      {
        $lookup: {
          from: "employees",
          localField: "employeeId",
          foreignField: "employeeId",
          as: "employeeDetails"
        }
      },
      {
        $unwind: {
          path: "$employeeDetails",
          preserveNullAndEmptyArrays: true
        }
      },
      {
        // ✅ Filter by clientId inside employeeDetails
        $match: {
          "employeeDetails.clientId": new mongoose.Types.ObjectId(clientId)
        }
      },
      {
        $sort: { date: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      totalExpenses: expenses.length,
      data: expenses
    });

  } catch (error) {
    console.error("Get all expenses error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};

// 🔍 Get current KM Rate
exports.getKmRate = async (req, res) => {
    try {
        const rateSetting = await GlobalSetting.findOne({ key: "kmRate" });
        const rate = rateSetting ? Number(rateSetting.value) : 10;

        res.status(200).json({
            success: true,
            rate: rate
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching rate",
            error: error.message
        });
    }
};

// ⚙️ Update global KM Rate
exports.updateKmRate = async (req, res) => {
    try {
        const { rate } = req.body;

        if (rate === undefined || isNaN(rate)) {
            return res.status(400).json({
                success: false,
                message: "Valid rate value is required"
            });
        }

        const updatedSetting = await GlobalSetting.findOneAndUpdate(
            { key: "kmRate" },
            { value: Number(rate) },
            { upsert: true, new: true }
        );

        res.status(200).json({
            success: true,
            message: "Global KM rate updated successfully",
            rate: updatedSetting.value
        });
    } catch (error) {
        console.error("Update rate error:", error);
        res.status(500).json({
            success: false,
            message: "Server error",
            error: error.message
        });
    }
};