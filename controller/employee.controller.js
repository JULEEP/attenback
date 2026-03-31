const Client = require("../models/Client");
const Employee = require("../models/Employee");
const Location = require("../models/Location");
const mongoose = require("mongoose");



// ➕ Add a new employee (Updated with new fields and clientId in URL)
exports.addEmployee = async (req, res) => {
  try {
    const { clientId } = req.params;

    // 🔴 Validate clientId
    if (!mongoose.Types.ObjectId.isValid(clientId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid clientId"
      });
    }

    // 🔴 Fetch client
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({
        success: false,
        message: "Client not found"
      });
    }

    // 🔴 Check employee limit
    if (client.myAddedEmployee >= client.employeesCount) {
      return res.status(400).json({
        success: false,
        message: "You have reached your employee limit. You cannot add more employees. Please upgrade your plan to add new employees.",
        totalAllowed: client.employeesCount,
        addedEmployees: client.myAddedEmployee,
        remainingEmployees: 0
      });
    }

    const {
      firstName, lastName, email, password, department, role,
      dob, addressLine1, addressLine2, city, state, pinCode, country,
      weekOffType, weekOffCount,
      shiftType, shiftHours,
      joinDate, phone, employeeId, locationId,
      parentsName, alternateNumber, salaryPerMonth, weekOffPerMonth,
      permissions // ✅ Added permissions
    } = req.body;

    // Combine first name and last name
    const name = `${firstName || ''} ${lastName || ''}`.trim();

    // 🔴 Duplicate employee check
    const existingEmployee = await Employee.findOne({
      $or: [{ email }, { employeeId }, { phone }]
    });

    if (existingEmployee) {
      return res.status(400).json({
        success: false,
        message: "Employee with this email, ID or phone already exists"
      });
    }

    // ✅ Create new employee with clientId
    const newEmployee = new Employee({
      name,
      firstName,
      lastName,
      email,
      password,
      department,
      role,
      dob: dob ? new Date(dob) : null,
      addressLine1,
      addressLine2,
      city,
      state,
      pinCode,
      country: country || "India",
      weekOffType,
      weekOffCount: weekOffCount || 0,
      shiftType: shiftType || "A",
      shiftHours: shiftHours || 8,
      joinDate: joinDate ? new Date(joinDate) : null,
      phone,
      employeeId,
      location: locationId,
      parentsName,
      alternateNumber,
      salaryPerMonth: Number(salaryPerMonth) || 0,
      weekOffPerMonth: Number(weekOffPerMonth) || 0,
      permissions: permissions || [], // ✅ Added permissions
      clientId // ✅ Added clientId
    });

    await newEmployee.save();

    // ✅ Update client employee count
    client.myAddedEmployee += 1;
    await client.save();

    const remainingEmployees = client.employeesCount - client.myAddedEmployee;

    // ⚠️ Info message when limit reached
    let infoMessage = null;
    if (remainingEmployees === 0) {
      infoMessage = "You have reached your employee limit. You cannot add more employees. Please upgrade your plan to add new employees.";
    }

    return res.status(201).json({
      success: true,
      message: "Employee added successfully",
      employee: newEmployee,
      totalAllowed: client.employeesCount,
      addedEmployees: client.myAddedEmployee,
      remainingEmployees,
      infoMessage
    });

  } catch (error) {
    console.error("Add employee error:", error);
    return res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};
// 📋 Get all employees
exports.getEmployees = async (req, res) => {
  try {
    const { clientId } = req.params;

    // 🔴 Validate clientId
    if (!mongoose.Types.ObjectId.isValid(clientId)) {
      return res.status(400).json({
        message: "Invalid clientId"
      });
    }

    // ✅ Fetch employees of specific client
    const employees = await Employee.find({ clientId });

    return res.status(200).json({
      totalEmployees: employees.length,
      employees
    });

  } catch (error) {
    console.error("Get employees error:", error);
    return res.status(500).json({
      message: "Server Error"
    });
  }
};

// 🔍 Get single employee by email or employeeId
exports.getEmployeeByEmail = async (req, res) => {
  try {
    const { email, employeeId } = req.query;

    if (!email && !employeeId)
      return res.status(400).json({ message: "Email or Employee ID is required" });

    const query = email ? { email } : { employeeId };
    const employee = await Employee.findOne(query);

    if (!employee) return res.status(404).json({ message: "Employee not found" });

    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};

// 🔐 Employee login (email or employeeId)
exports.loginEmployee = async (req, res) => {
  try {
    const { email, employeeId, password } = req.body;

    if (!email && !employeeId)
      return res.status(400).json({ message: "Email or Employee ID is required" });

    const query = email ? { email } : { employeeId };
    const employee = await Employee.findOne(query);

    if (!employee) return res.status(404).json({ message: "Employee not found" });
    if (employee.password !== password)
      return res.status(401).json({ message: "Invalid password" });

    res.json({
      message: "Login successful",
      employee: {
        id: employee._id,
        name: employee.name,
        email: employee.email,
        role: employee.role,
        department: employee.department,
        employeeId: employee.employeeId,
        joinDate: employee.joinDate,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};
// 🔹 Get attendance summary for one employee
exports.getEmployeeAttendanceSummary = async (req, res) => {
  try {
    const { email, employeeId } = req.query;
    if (!email && !employeeId) return res.status(400).json({ message: "Email or Employee ID required" });

    const query = email ? { email } : { employeeId };
    const records = await Attendance.find(query);

    const totalDays = records.length;
    const presentDays = records.filter(r => r.status === "Present").length;
    const absentDays = records.filter(r => r.status === "Absent").length;
    const attendanceRate = totalDays === 0 ? 0 : ((presentDays / totalDays) * 100).toFixed(2);

    res.json({ totalDays, presentDays, absentDays, attendanceRate });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server Error", error });
  }
};
// ✅ Assign Location to Employee
exports.assignLocation = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const { locationId } = req.body;

    if (!employeeId || !locationId) {
      return res
        .status(400)
        .json({ message: "Employee ID and Location ID are required" });
    }

    const employee = await Employee.findOne({ employeeId });
    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    const location = await Location.findById(locationId);
    if (!location) {
      return res.status(404).json({ message: "Location not found" });
    }

    // 🔹 Assign location to employee
    employee.location = location._id;
    await employee.save();

    // (Optional) also add employee reference in location document
    await Location.findByIdAndUpdate(locationId, {
      $addToSet: { assignedEmployees: employee._id },
    });

    res.status(200).json({
      message: `Location '${location.name}' assigned to employee '${employee.name}'`,
      employee,
    });
  } catch (err) {
    console.error("Assign location error:", err);
    res.status(500).json({
      message: "Failed to assign location",
      error: err.message,
    });
  }
};



// Alternative version if you want to search by employeeId instead of MongoDB _id
exports.getAssignedLocationByEmployeeId = async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!employeeId) {
      return res.status(400).json({
        success: false,
        message: "Employee ID is required"
      });
    }

    // Find employee by employeeId and populate location details
    const employee = await Employee.findOne({ employeeId })
      .populate('location', 'name latitude longitude fullAddress isActive')
      .select('name email employeeId location');

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: "Employee not found"
      });
    }

    // If employee has no location assigned
    if (!employee.location) {
      return res.status(200).json({
        success: true,
        message: "No location assigned to this employee",
        data: {
          employee: {
            _id: employee._id,
            name: employee.name,
            email: employee.email,
            employeeId: employee.employeeId
          },
          location: null
        }
      });
    }

    // Return employee with assigned location
    res.status(200).json({
      success: true,
      message: "Assigned location fetched successfully",
      data: {
        employee: {
          _id: employee._id,
          name: employee.name,
          email: employee.email,
          employeeId: employee.employeeId
        },
        location: employee.location
      }
    });

  } catch (error) {
    console.error("Get assigned location error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch assigned location",
      error: error.message
    });
  }
};



exports.updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    
    console.log("🔄 Update request for employee ID:", id);
    console.log("📦 Update data received:", req.body);

    // Find employee first
    const existingEmployee = await Employee.findById(id);
    if (!existingEmployee) {
      return res.status(404).json({ 
        success: false,
        message: "Employee not found" 
      });
    }

    // Prepare update data - only update what's provided
    const updateData = { ...req.body };
    
    // Remove empty or undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined || updateData[key] === '') {
        delete updateData[key];
      }
    });

    // Handle name if firstName/lastName provided
    if (updateData.firstName || updateData.lastName) {
      const firstName = updateData.firstName || existingEmployee.firstName;
      const lastName = updateData.lastName || existingEmployee.lastName;
      updateData.name = `${firstName || ''} ${lastName || ''}`.trim();
    }

    console.log("✅ Final update data:", updateData);

    // Update with runValidators: false to avoid validation errors
    const updatedEmployee = await Employee.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: false } // ✅ IMPORTANT: runValidators: false
    );

    console.log("✅ Employee updated successfully:", updatedEmployee._id);

    res.status(200).json({
      success: true,
      message: "Employee updated successfully",
      employee: updatedEmployee
    });
  } catch (error) {
    console.error("❌ Update employee error:", error);
    res.status(500).json({ 
      success: false,
      message: "Server error",
      error: error.message 
    });
  }
};

// 🗑️ Delete Employee
exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await Employee.findByIdAndDelete(id);

    if (!employee) {
      return res.status(404).json({ message: "Employee not found" });
    }

    res.json({ message: "Employee deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error });
  }
};


