// const Location = require("../models/Location");

// // ✅ Add or Update Location
// exports.saveLocation = async (req, res) => {
//   try {
//     const { name, latitude, longitude } = req.body;
//     if (!name || !latitude || !longitude) {
//       return res.status(400).json({ message: "All fields are required" });
//     }

//     // Make other locations inactive
//     await Location.updateMany({}, { isActive: false });

//     const newLocation = await Location.create({
//       name,
//       latitude,
//       longitude,
//       isActive: true,
//     });

//     res.status(200).json({
//       message: "Office location saved successfully",
//       location: newLocation,
//     });
//   } catch (err) {
//     res.status(500).json({ message: "Failed to save location", error: err.message });
//   }
// };

// // ✅ Get Active Location
// exports.getActiveLocation = async (req, res) => {
//   try {
//     const location = await Location.findOne({ isActive: true });
//     if (!location)
//       return res.status(404).json({ message: "No active location found" });

//     res.status(200).json({ message: "Active location fetched", location });
//   } catch (err) {
//     res.status(500).json({ message: "Failed to fetch active location", error: err.message });
//   }
// };


const Client = require("../models/Client");
const Location = require("../models/Location");
const mongoose = require("mongoose");


// ✅ Add New Location
exports.addLocation = async (req, res) => {
  try {
    const { clientId } = req.params;
    const { name, latitude, longitude, fullAddress } = req.body;

    // 🔴 Validate clientId
    if (!mongoose.Types.ObjectId.isValid(clientId)) {
      return res.status(400).json({ message: "Invalid clientId" });
    }

    // 🔴 Check client exists
    const client = await Client.findById(clientId);
    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    // 🔹 Validation
    if (!name || !latitude || !longitude || !fullAddress) {
      return res.status(400).json({
        message: "All fields are required (name, latitude, longitude, fullAddress)"
      });
    }

    // ✅ Create location with clientId
    const location = await Location.create({
      name,
      latitude,
      longitude,
      fullAddress,
      clientId,
      isActive: true
    });

    return res.status(201).json({
      success: true,
      message: "Location added successfully",
      location
    });

  } catch (err) {
    console.error("Add Location Error:", err);
    return res.status(500).json({
      success: false,
      message: "Failed to add location",
      error: err.message
    });
  }
};


// ✅ Get All Locations
exports.getAllLocations = async (req, res) => {
  try {
    const { clientId } = req.params;

    // 🔴 Validate clientId
    if (!mongoose.Types.ObjectId.isValid(clientId)) {
      return res.status(400).json({ message: "Invalid clientId" });
    }

    // 🔹 Fetch locations only for this client
    const locations = await Location.find({ clientId });

    if (!locations.length) {
      return res.status(404).json({ message: "No locations found for this client" });
    }

    return res.status(200).json({
      message: "All locations fetched",
      totalLocations: locations.length,
      locations
    });

  } catch (err) {
    console.error("Get Locations Error:", err);
    return res.status(500).json({
      message: "Failed to fetch locations",
      error: err.message
    });
  }
};


// ✅ Update Location (optional, for admin edits)
exports.updateLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, fullAddress, latitude, longitude } = req.body;

    const updated = await Location.findByIdAndUpdate(
      id,
      { name, latitude, longitude, fullAddress },
      { new: true }
    );

    if (!updated)
      return res.status(404).json({ message: "Location not found" });

    res.status(200).json({ message: "Location updated", location: updated });
  } catch (err) {
    res.status(500).json({ message: "Failed to update location", error: err.message });
  }
};

// ✅ Delete Location (optional)
exports.deleteLocation = async (req, res) => {
  try {
    const { id } = req.params;
    await Location.findByIdAndDelete(id);
    res.status(200).json({ message: "Location deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete location", error: err.message });
  }
};
