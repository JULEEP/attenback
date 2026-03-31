// const Shift = require("../models/Shift");

// // ✅ Assign new shift
// exports.assignShift = async (req, res) => {
//   try {
//     const { employeeId, employeeName, shiftType, startTime, endTime } = req.body;

//     if (!employeeId || !employeeName || !shiftType || !startTime || !endTime) {
//       return res.status(400).json({ message: "All fields are required" });
//     }

//     const newShift = new Shift({
//       employeeId,
//       employeeName,
//       shiftType,
//       startTime,
//       endTime,
//     });

//     await newShift.save();
//     res.status(201).json({ message: "Shift assigned successfully", shift: newShift });
//   } catch (error) {
//     console.error("Error assigning shift:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // ✅ Get all shifts
// exports.getAllShifts = async (req, res) => {
//   try {
//     const shifts = await Shift.find().sort({ createdAt: -1 });
//     res.status(200).json(shifts);
//   } catch (error) {
//     console.error("Error fetching shifts:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // ✅ Get shift by ID
// exports.getShiftById = async (req, res) => {
//   try {
//     const shift = await Shift.findById(req.params.id);
//     if (!shift) return res.status(404).json({ message: "Shift not found" });
//     res.status(200).json(shift);
//   } catch (error) {
//     console.error("Error fetching shift:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // ✅ Update shift
// exports.updateShift = async (req, res) => {
//   try {
//     const updatedShift = await Shift.findByIdAndUpdate(req.params.id, req.body, {
//       new: true,
//       runValidators: true,
//     });
//     if (!updatedShift) return res.status(404).json({ message: "Shift not found" });
//     res.status(200).json({ message: "Shift updated successfully", shift: updatedShift });
//   } catch (error) {
//     console.error("Error updating shift:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };

// // ✅ Delete shift
// exports.deleteShift = async (req, res) => {
//   try {
//     const deleted = await Shift.findByIdAndDelete(req.params.id);
//     if (!deleted) return res.status(404).json({ message: "Shift not found" });
//     res.status(200).json({ message: "Shift deleted successfully" });
//   } catch (error) {
//     console.error("Error deleting shift:", error);
//     res.status(500).json({ message: "Server error" });
//   }
// };

const mongoose = require("mongoose");
const Client = require("../models/Client");
const Employee = require("../models/Employee");

const Shift = require("../models/Shift");

// ✅ Assign new shift (YEH PEHLE SE HAI)
exports.assignShift = async (req, res) => {
  try {
    const {
      clientId,        // ✅ NEW
      employeeId,
      employeeName,
      shiftType,
      startTime,
      endTime
    } = req.body;

    // ✅ Validation
    if (!clientId || !employeeId || !employeeName || !shiftType || !startTime || !endTime) {
      return res.status(400).json({
        message: "All fields including clientId are required"
      });
    }

    // ✅ Shift type validation
    if (!/^[A-Z]$/.test(shiftType)) {
      return res.status(400).json({
        message: "Shift type should be a single letter from A to Z"
      });
    }

    const newShift = new Shift({
      clientId,                         // ✅ SAVE clientId
      employeeId,
      employeeName,
      shiftType: shiftType.toUpperCase(),
      startTime,
      endTime,
      isActive: true                    // ✅ default true (safe)
    });

    await newShift.save();

    return res.status(201).json({
      success: true,
      message: "Shift assigned successfully",
      shift: newShift
    });

  } catch (error) {
    console.error("Error assigning shift:", error);
    return res.status(500).json({ message: "Server error" });
  }
};

// ✅ Get all shifts (YEH PEHLE SE HAI)
exports.getAllShifts = async (req, res) => {
  try {
    const { clientId } = req.params;

    if (!clientId) {
      return res.status(400).json({
        message: "clientId is required",
      });
    }

    const shifts = await Shift.find({ clientId })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: shifts.length,
      shifts, // 👈 agar data hoga to yahin show hoga
    });

  } catch (error) {
    console.error("Error fetching shifts:", error);
    res.status(500).json({ message: "Server error" });
  }
};


// ✅ Get shift by ID (YEH PEHLE SE HAI)
exports.getShiftById = async (req, res) => {
  try {
    const shift = await Shift.findById(req.params.id);
    if (!shift) return res.status(404).json({ message: "Shift not found" });
    res.status(200).json(shift);
  } catch (error) {
    console.error("Error fetching shift:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Update shift (YEH PEHLE SE HAI)
exports.updateShift = async (req, res) => {
  try {
    const updatedShift = await Shift.findByIdAndUpdate(
      req.params.id, 
      req.body, 
      {
        new: true,
        runValidators: true,
      }
    );
    if (!updatedShift) return res.status(404).json({ message: "Shift not found" });
    res.status(200).json({ 
      message: "Shift updated successfully", 
      shift: updatedShift 
    });
  } catch (error) {
    console.error("Error updating shift:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ Delete shift (YEH PEHLE SE HAI)
exports.deleteShift = async (req, res) => {
  try {
    const deleted = await Shift.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Shift not found" });
    res.status(200).json({ message: "Shift deleted successfully" });
  } catch (error) {
    console.error("Error deleting shift:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// ✅ NEW: Get all unique shift types for dropdown
exports.getAllShiftTypes = async (req, res) => {
  try {
    // Database se unique shift types get karo
    const shiftTypes = await Shift.distinct("shiftType");
    res.status(200).json(shiftTypes);
  } catch (error) {
    console.error("Error fetching shift types:", error);
    res.status(500).json({ message: "Server error" });
  }
};



// ✅ GET MASTER SHIFTS WITH CLIENT ID VALIDATION
exports.getMasterShifts = async (req, res) => {
  try {
    const { clientId } = req.params;
    
    console.log("📝 GET MASTER SHIFTS REQUEST FOR CLIENT:", clientId);
    
    // Validate clientId
    if (!mongoose.Types.ObjectId.isValid(clientId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid clientId"
      });
    }
    
    // Check if client exists
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found"
      });
    }
    
    const masterShifts = await Shift.find({ 
      isMasterShift: true,
      isActive: true
    }).sort({ shiftType: 1 });

    console.log("✅ FOUND MASTER SHIFTS FOR CLIENT:", masterShifts.length);
    
    res.status(200).json({ 
      success: true,
      data: masterShifts,
      clientId: clientId,
      clientName: client.name
    });
    
  } catch (error) {
    console.error("❌ GET MASTER SHIFTS ERROR:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};




// ✅ 3. GET ALL EMPLOYEE ASSIGNMENTS (Legacy + New data)
exports.getEmployeeAssignments = async (req, res) => {
  try {
    console.log("📝 GET EMPLOYEE ASSIGNMENTS REQUEST");
    
    // New assignments (with employeeAssignment field)
    const newAssignments = await Shift.find({ 
      isMasterShift: false,
      isActive: true,
      "employeeAssignment.employeeId": { $exists: true }
    });
    
    // Legacy assignments (old format)
    const legacyAssignments = await Shift.find({ 
      employeeId: { $exists: true, $ne: null },
      isMasterShift: { $exists: false }
    });
    
    // Convert legacy to new format
    const convertedLegacy = legacyAssignments.map(legacy => {
      return {
        ...legacy.toObject(),
        isMasterShift: false,
        employeeAssignment: {
          employeeId: legacy.employeeId,
          employeeName: legacy.employeeName,
          selectedTimeRange: legacy.startTime && legacy.endTime ? `${legacy.startTime} - ${legacy.endTime}` : "Not specified",
          selectedDescription: `Legacy shift ${legacy.shiftType}`,
          startTime: legacy.startTime,
          endTime: legacy.endTime,
          assignedDate: legacy.createdAt
        }
      };
    });
    
    const allAssignments = [...newAssignments, ...convertedLegacy];

    // ✅ Filter out inactive employees
    const activeAssignments = await Promise.all(allAssignments.map(async (assignment) => {
        const empId = assignment.employeeAssignment?.employeeId || assignment.employeeId;
        if (!empId) return null;
        const emp = await Employee.findOne({ employeeId: empId });
        return emp && emp.status !== 'inactive' ? assignment : null;
    }));
    
    const validAssignments = activeAssignments.filter(a => a !== null);
    
    console.log("✅ FOUND ASSIGNMENTS:", validAssignments.length);
    
    res.status(200).json({ 
      success: true,
      data: validAssignments
    });
  } catch (error) {
    console.error("❌ GET ASSIGNMENTS ERROR:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error"
    });
  }
};
