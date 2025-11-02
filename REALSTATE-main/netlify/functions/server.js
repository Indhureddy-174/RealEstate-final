// Netlify Serverless Function - Main API handler
const serverless = require('serverless-http');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// MongoDB connection handler (cached for serverless)
let cachedDb = null;

async function connectToDatabase() {
  if (cachedDb && mongoose.connection.readyState === 1) {
    return cachedDb;
  }

  const mongoURI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/realestate";
  
  try {
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000,
    });
    cachedDb = mongoose.connection;
    console.log("MongoDB connected");
    return cachedDb;
  } catch (err) {
    console.error("MongoDB connection error:", err);
    throw err;
  }
}

// Initialize database connection
connectToDatabase().catch(console.error);

// Import models
const Property = require('./models/Property');
const User = require('./models/user');
const ContactRequest = require('./models/contactRequest');

const wishlistSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property" },
});

const purchaseSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  property: { type: mongoose.Schema.Types.ObjectId, ref: "Property" },
  date: { type: Date, default: Date.now },
});

const Wishlist = mongoose.models.Wishlist || mongoose.model("Wishlist", wishlistSchema);
const Purchase = mongoose.models.Purchase || mongoose.model("Purchase", purchaseSchema);

// Multer setup for file uploads (using memory storage for serverless)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Middleware to ensure DB connection
const ensureConnection = async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (err) {
    res.status(500).json({ error: 'Database connection failed' });
  }
};

// Token verification middleware
async function verifyToken(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: "Token missing" });

    const decoded = jwt.verify(token, process.env.JWT_SECRET || "sectiona");
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    req.user = user;
    next();
  } catch (err) {
    res.status(403).json({ message: "Invalid token" });
  }
}

// Root route
app.get("/", (req, res) => {
  res.json({ 
    message: "Real Estate API is running", 
    status: "OK",
    endpoints: {
      properties: "/api/properties",
      wishlist: "/api/wishlist",
      contactRequests: "/api/contact-requests",
      auth: {
        signup: "/signup",
        login: "/login",
        profile: "/profile"
      }
    }
  });
});

// Get all properties
app.get("/api/properties", ensureConnection, async (req, res) => {
  try {
    const properties = await Property.find();
    res.json(properties);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add new property (with file upload - for serverless, we'll handle base64 images)
app.post("/api/properties", ensureConnection, async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: "Token missing" });
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "sectiona");
    const user = await User.findById(decoded.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Handle images - if base64, store references; otherwise use provided paths
    let imagePaths = [];
    if (req.body.images && Array.isArray(req.body.images)) {
      imagePaths = req.body.images;
    } else if (req.body.image) {
      imagePaths = [req.body.image];
    }

    const newProperty = new Property({
      title: req.body.title,
      type: req.body.category || req.body.type,
      price: req.body.price,
      location: req.body.location,
      bedrooms: req.body.rooms || req.body.bedrooms,
      bathrooms: req.body.bathrooms || 1,
      area: req.body.sqft || req.body.area,
      ownerName: user.name,
      ownerContact: user.phone,
      images: imagePaths,
      isRent: req.body.isRent === 'true' || req.body.isRent === true,
    });

    await newProperty.save();
    res.json(newProperty);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Wishlist routes
app.get("/api/wishlist", ensureConnection, verifyToken, async (req, res) => {
  try {
    const wishlist = await Wishlist.find({ user: req.user._id }).populate("property");
    res.json({ wishlist: wishlist.map(w => w.property) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/wishlist", ensureConnection, verifyToken, async (req, res) => {
  try {
    const exists = await Wishlist.findOne({ user: req.user._id, property: req.body.id });
    if (!exists) {
      const newItem = new Wishlist({ user: req.user._id, property: req.body.id });
      await newItem.save();
    }
    const wishlist = await Wishlist.find({ user: req.user._id }).populate("property");
    res.json({ wishlist: wishlist.map(w => w.property) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete("/api/wishlist/:id", ensureConnection, verifyToken, async (req, res) => {
  try {
    await Wishlist.deleteOne({ user: req.user._id, property: req.params.id });
    const wishlist = await Wishlist.find({ user: req.user._id }).populate("property");
    res.json({ wishlist: wishlist.map(w => w.property) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Auth routes
app.post("/signup", ensureConnection, async (req, res) => {
  const { username, password, email, name, phone } = req.body;
  try {
    // Check if username exists
    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return res.status(400).json({ message: "Username already exists. Please choose a different username." });
    }
    
    // Check if email exists
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return res.status(400).json({ message: "Email already registered. Please use a different email or try logging in." });
    }
    
    // Validate required fields
    if (!username || !password || !email || !name) {
      return res.status(400).json({ message: "All fields (username, password, email, name) are required." });
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword, email, name, phone });
    await newUser.save();
    res.json({ message: "User registered successfully" });
  } catch (err) {
    // Handle MongoDB duplicate key errors
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return res.status(400).json({ 
        message: `${field === 'username' ? 'Username' : 'Email'} already exists. Please use a different ${field}.` 
      });
    }
    res.status(500).json({ error: err.message });
  }
});

app.post("/login", ensureConnection, async (req, res) => {
  const { username, password } = req.body;
  try {
    const user = await User.findOne({ username });
    if (!user) return res.status(404).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid password" });

    const token = jwt.sign({ username: user.username, id: user._id }, process.env.JWT_SECRET || "sectiona", { expiresIn: "1h" });
    res.json({ message: "Access granted", token, user: { username: user.username, name: user.name, email: user.email, phone: user.phone, joined: user.joined, _id: user._id } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/profile", ensureConnection, verifyToken, (req, res) => {
  res.json({ message: "access granted", user: req.user });
});

// Contact Requests
app.post("/api/contact-requests", ensureConnection, verifyToken, async (req, res) => {
  try {
    const { propertyId, message } = req.body;
    
    const property = await Property.findById(propertyId);
    if (!property) {
      return res.status(404).json({ error: "Property not found" });
    }

    const newContactRequest = new ContactRequest({
      buyer: req.user._id,
      property: propertyId,
      buyerName: req.user.name,
      buyerEmail: req.user.email,
      buyerPhone: req.user.phone || '',
      message: message
    });

    await newContactRequest.save();
    res.json({ message: "Contact request submitted successfully", contactRequest: newContactRequest });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/contact-requests", ensureConnection, verifyToken, async (req, res) => {
  try {
    const requests = await ContactRequest.find({ buyer: req.user._id })
      .populate("property")
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/api/contact-requests/seller", ensureConnection, verifyToken, async (req, res) => {
  try {
    const userProperties = await Property.find({ ownerContact: req.user.phone });
    const propertyIds = userProperties.map(p => p._id);
    
    const requests = await ContactRequest.find({ property: { $in: propertyIds } })
      .populate("property")
      .populate("buyer", "name email phone")
      .sort({ createdAt: -1 });
    
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Purchase History
app.get("/api/purchase-history", ensureConnection, verifyToken, async (req, res) => {
  try {
    const purchases = await Purchase.find({ user: req.user._id }).populate("property");
    res.json({ purchases: purchases.map(p => ({ property: p.property, date: p.date })) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/purchase", ensureConnection, verifyToken, async (req, res) => {
  try {
    const newPurchase = new Purchase({ user: req.user._id, property: req.body.id });
    await newPurchase.save();
    res.json({ message: "Purchase recorded" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Seed/Update properties with Indian-style names (Admin endpoint)
app.post("/api/seed-properties", ensureConnection, async (req, res) => {
  try {
    const indianProperties = require('./propertiesData');

    // Clear existing properties and insert new ones
    await Property.deleteMany({});
    const result = await Property.insertMany(indianProperties);
    
    res.json({ 
      message: "Properties updated with Indian-style names successfully",
      count: result.length,
      properties: result
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Export serverless handler
module.exports.handler = serverless(app);

