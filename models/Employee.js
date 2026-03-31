// const mongoose = require("mongoose");

// const employeeSchema = new mongoose.Schema({
//   name: { type: String, required: true },
//   email: { type: String, required: true, required: true },
//   password: { type: String, required: true }, // new field
//   department: { type: String },
//   role: { type: String },
//   joinDate: { type: Date },
//   phone: { type: String },
//   address: { type: String },
//   employeeId: { type: String, unique: true, required: true }
// });

// module.exports = mongoose.model("Employee", employeeSchema);

// const mongoose = require("mongoose");

// const employeeSchema = new mongoose.Schema({
//   name: { type: String, required: true },
//   email: { type: String, required: true },
//   password: { type: String, required: true },
//   department: { type: String },
//   role: { type: String },
//   joinDate: { type: Date },
//   phone: { type: String },
//   address: { type: String },

//   // 🔥 Salary fields added
//   salaryPerMonth: { 
//     type: Number, 
//     default: 0 
//   },

//   shiftHours: { 
//     type: Number, 
//     default: 0 
//   },

//   weekOffPerMonth: {         // ⭐ ADDED NEW FIELD
//     type: Number,
//     default: 0
//   },
  
//   employeeId: { type: String, unique: true, required: true },

//   location: { 
//     type: mongoose.Schema.Types.ObjectId, 
//     ref: "Location", 
//     default: null 
//   }
// });

// module.exports = mongoose.model("Employee", employeeSchema);


const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema({
  // Personal Info
  name: { type: String, required: true },
  firstName: { type: String },
  lastName: { type: String },
  email: { type: String, required: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  alternateNumber: { type: String },
  parentsName: { type: String },
  
  // Employment Info
  employeeId: { type: String, unique: true, required: true },
  joinDate: { type: Date, required: true },
  dob: { type: Date },
  
  // Department & Role
  departmentId: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Department',
    default: null
  },
  roleId: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Role',
    default: null
  },
  department: { type: String, required: true },
  role: { type: String, required: true },
  
  // Address
  addressLine1: { type: String },
  addressLine2: { type: String },
  city: { type: String },
  state: { type: String },
  pinCode: { type: String },
  country: { type: String, default: "India" },
  address: { type: String }, // For simple address field
  
  // Location & Client
  location: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Location", 
    default: null 
  },
  clientId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Client",
    required: true 
  },
  
  // Shift & Schedule
  shiftType: { type: String, default: "A" },
  shiftHours: { type: Number, default: 8 },
  
  // Salary
  salaryPerMonth: { type: Number, default: 0 },
  weekOffPerMonth: { type: Number, default: 0 },
  
  // Week Off
  weekOffType: { 
    type: String, 
    enum: ['day', 'number', ''], 
    default: '' 
  },
  weekOffCount: { type: Number, default: 0 },
  
  // Status
  status: { 
    type: String, 
    enum: ['active', 'inactive'], 
    default: 'active' 
  },
  
  // Permissions
  permissions: {
    type: [String],
    default: []
  },
  
  // Timestamps
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }

}, { timestamps: true });

// Pre-save middleware to combine firstName and lastName
employeeSchema.pre('save', function(next) {
  if (this.firstName || this.lastName) {
    this.name = `${this.firstName || ''} ${this.lastName || ''}`.trim();
  }
  
  // Create simple address from components if needed
  if (!this.address && (this.addressLine1 || this.city || this.state)) {
    const addressParts = [];
    if (this.addressLine1) addressParts.push(this.addressLine1);
    if (this.addressLine2) addressParts.push(this.addressLine2);
    if (this.city) addressParts.push(this.city);
    if (this.state) addressParts.push(this.state);
    if (this.pinCode) addressParts.push(this.pinCode);
    if (this.country) addressParts.push(this.country);
    this.address = addressParts.join(', ');
  }
  
  next();
});

module.exports = mongoose.model("Employee", employeeSchema);