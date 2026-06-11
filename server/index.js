const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Log incoming requests to debug easily
app.use((req, res, next) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} request received at ${req.url}`);
    next();
});

// Simple direct MongoDB connection (Without external env files to avoid silent failure)
const MONGO_URI = 'mongodb://127.0.0.1:27017/mini_crm';

console.log("Attempting to connect to MongoDB...");

mongoose.connect(MONGO_URI)
.then(() => {
    console.log("✅ MongoDB CRM Database Connected Successfully!");
})
.catch((err) => {
    console.log("⚠️ MongoDB Connection failed! Make sure MongoDB Server/Compass is running.");
    console.log("Error details:", err.message);
});

// Lead Schema & Model
const leadSchema = new mongoose.Schema({
    name: String,
    email: String,
    source: { type: String, default: 'Website Form' },
    status: { type: String, default: 'New' },
    notes: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now }
});

const Lead = mongoose.models.Lead || mongoose.model('Lead', leadSchema);

// Test Base Route
app.get('/', (req, res) => {
    res.send("CRM Backend is working perfectly!");
});

// Fetch Leads Route
app.get('/api/leads', async (req, res) => {
    try {
        const leads = await Lead.find().sort({ createdAt: -1 });
        res.json(leads);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create Lead Route
app.post('/api/leads', async (req, res) => {
    try {
        const newLead = new Lead(req.body);
        const savedLead = await newLead.save();
        res.status(201).json(savedLead);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// Update Lead Route
app.put('/api/leads/:id', async (req, res) => {
    try {
        const { status, notes } = req.body;
        const updatedLead = await Lead.findByIdAndUpdate(
            req.params.id,
            { status, notes },
            { new: true }
        );
        res.json(updatedLead);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 CRM Backend server started! Listening on port ${PORT}`);
    console.log(`Open http://localhost:${PORT} in your browser to check.`);
});