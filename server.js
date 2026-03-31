// ✅ Load environment variables
require("dotenv").config();

// ============================================
// 🔥 CRITICAL DNS FIX - MUST BE HERE
// ============================================
const dns = require('dns');

// Force Google DNS
dns.setServers([
    '8.8.8.8',      // Google Primary
    '8.8.4.4',      // Google Secondary
    '1.1.1.1',      // Cloudflare
    '208.67.222.222' // OpenDNS
]);

// IPv4 force karne ka patch
const originalLookup = dns.lookup;
dns.lookup = (hostname, options, callback) => {
    if (typeof options === 'function') {
        callback = options;
        options = { family: 4, hints: dns.ADDRCONFIG };
    } else {
        options = options || {};
        options.family = 4;
        options.hints = dns.ADDRCONFIG;
    }
    return originalLookup(hostname, options, callback);
};

console.log('🔧 DNS Fix Applied');
console.log('📡 DNS Servers:', dns.getServers());

// ✅ Import required packages
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

// ✅ Initialize Express app
const app = express();

// ✅ Middleware setup
const allowedOrigins = [
    "http://localhost:5173", 
    "http://localhost:3000",
    "http://localhost:3001", 
    "https://attendancefrontend.vercel.app",
    "https://bm-frontend-lyart.vercel.app",
    "https://www.timelyhealth.in",
    "https://timelyhealth.in"
];

app.use(
    cors({
        origin: function (origin, callback) {
            if (!origin) return callback(null, true);
            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            } else {
                return callback(new Error("Not allowed by CORS"));
            }
        },
        credentials: true,
    })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ✅ Serve static files (for uploaded images)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ MongoDB Connection String
const MONGO_URI = process.env.MONGO_URI || "mongodb+srv://saquiba:saquiba123@cluster0.hrgeeif.mongodb.net/attendance?retryWrites=true&w=majority&appName=attendance";

console.log('🔄 Connecting to MongoDB...');

// ✅ Connect MongoDB with FIXED options (removed bufferMaxEntries)
mongoose
    .connect(MONGO_URI, {
        dbName: "attendanceDB",
        // Connection timeouts
        serverSelectionTimeoutMS: 30000,
        connectTimeoutMS: 30000,
        socketTimeoutMS: 60000,
        family: 4, // Force IPv4
        // TLS options
        tls: true,
        tlsAllowInvalidCertificates: true,
        tlsAllowInvalidHostnames: true,
        // Retry writes
        retryWrites: true,
        retryReads: true,
        w: 'majority',
        // Pool settings
        maxPoolSize: 10,
        minPoolSize: 1,
        // Buffer commands - bufferMaxEntries hata diya
        bufferCommands: true,
        // Heartbeat
        heartbeatFrequencyMS: 10000,
    })
    .then(() => {
        console.log("✅✅✅ MongoDB Connected Successfully! ✅✅✅");
        console.log("📊 Database:", mongoose.connection.name);
        console.log("🌐 Host:", mongoose.connection.host);
    })
    .catch((err) => {
        console.error("❌❌❌ MongoDB Connection Error ❌❌❌");
        console.error("Error Name:", err.name);
        console.error("Error Code:", err.code);
        console.error("Error Message:", err.message);
        
        if (err.name === 'MongoParseError') {
            console.error('\n🔍 FIX: Remove unsupported options like bufferMaxEntries');
        }
        
        if (err.name === 'MongooseServerSelectionError') {
            console.error('\n🔍 URGENT FIXES:');
            console.error('1️⃣  Switch to different network (not iPhone hotspot)');
            console.error('2️⃣  VPN use karo (ProtonVPN free)');
            console.error('3️⃣  Check IP whitelist: 0.0.0.0/0 in MongoDB Atlas');
            console.error('4️⃣  Run: ipconfig /flushdns');
        }
    });

// ✅ ROUTES
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/employees", require("./routes/employee.routes"));
app.use("/api/leaves", require("./routes/leave.routes"));
app.use("/api/shifts", require("./routes/shift.routes"));
app.use("/api/admin", require("./routes/adminroutes"));
app.use("/api/empl", require("./routes/empl.routers"));
app.use("/api/location", require("./routes/location.routes"));
app.use("/api/attendance", require("./routes/attendance.routes"));
app.use("/api/attendancesummary", require("./routes/attendancesummary.routes"));
app.use("/api/salary", require("./routes/salary.routes"));
app.use("/api/user-activity", require("./routes/userActivity.routes"));

const applicationRoutes = require("./routes/jobApplication.routes");
app.use("/api/applications", applicationRoutes);


app.use("/api/jobs", require("./routes/jobPost.routes")); // Move to top
app.use("/api/candidate", require("./routes/candidate.routes")); // Candidate Routes


app.use("/api/roles", require("./routes/role.routes"));
app.use("/api/expense", require("./routes/expense.routes"));
app.use("/api/permissions", require("./routes/permission.routes"));




// ✅ Default test route
app.get("/", (req, res) => {
    res.json({
        message: "✅ Attendance API is running successfully!",
        dnsServers: dns.getServers(),
        dbStatus: mongoose.connection.readyState === 1 ? "Connected" : "Disconnected",
        availableRoutes: {
            auth: "/api/auth",
            employees: "/api/employees",
            admin: "/api/admin",
            empl: "/api/empl",
            leaves: "/api/leaves",
            shifts: "/api/shifts",
            location: "/api/location",
            salary: "/api/salary",
            attendance: {
                checkin: "POST /api/attendance/checkin",
                checkout: "POST /api/attendance/checkout",
                getAll: "GET /api/attendance/all",
            },
        },
    });
});

// ✅ Start the Server
const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
    console.log(`\n🚀 Server running on port ${PORT}`);
    console.log(`📍 Check-in: POST http://localhost:${PORT}/api/attendance/checkin`);
    console.log(`📍 Check-out: POST http://localhost:${PORT}/api/attendance/checkout`);
    console.log(`📍 View all: GET http://localhost:${PORT}/api/attendance/all`);
    console.log(`📍 Frontend: http://localhost:3000`);
    console.log(`💻 DNS Servers: ${dns.getServers().join(', ')}\n`);
});

// ✅ Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n👋 Shutting down gracefully...');
    await mongoose.connection.close();
    console.log('👋 MongoDB connection closed');
    process.exit(0);
});