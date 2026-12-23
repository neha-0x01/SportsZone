const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB Connected Successfully!"))
    .catch((error) => console.log("MongoDB Connection Error:", error));
app.use(cors());
app.use(express.json());

const newsRoutes = require("./routes/newsRoutes");
const adminRoutes = require("./routes/adminRoutes");
const matchRoutes = require("./routes/matchRoutes");
const discussionRoutes = require("./routes/discussionRoutes");


app.use("/api/news", newsRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/discussions", discussionRoutes);


// Home Route
app.get("/", (req, res) => {
    res.send("Welcome to SportsZone Backend!");
});

// API Test Route
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "SportsZone API is working successfully!"
    });
});

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`SportsZone Backend running on port ${PORT}`);
});