require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

const app = express();
const session = require("express-session");

app.use(
  session({
    secret: "841df3d74599a67999bb59b41a3ee6cc6f796e51cdf47a5626a04f7c6840c11d", // use env in production
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }, // true if using https
  })
);

// Middlewares
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cors());
app.use((req, res, next) => {
  if (req.session && req.session.user) {
    req.user = req.session.user;
  }
  next();
});


// Serve static files (like uploaded images)
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));

// Root route - serve welcome page for non-logged-in users, home page for logged-in users
app.get("/", (req, res) => {
  // If user is logged in, show home page
  if (req.session && req.session.user) {
    res.sendFile(path.join(__dirname, "public", "home_page.html"));
  } else {
    // Otherwise show welcome page
    res.sendFile(path.join(__dirname, "public", "welcome.html"));
  }
});

// DB Connection
mongoose.connect("mongodb://localhost:27017/c-forum", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).catch(err => {
  console.error("MongoDB Connection Error:", err.message);
});

mongoose.connection.on("connected", () => {
  console.log("✓ MongoDB connected successfully");
});

mongoose.connection.on("error", (err) => {
  console.error("MongoDB connection error:", err);
});

// Routes
const authRoutes = require("./routes/auth");
const followRoutes = require("./routes/followRoutes"); 
const trendingRoutes = require('./routes/trending');
const postRoutes = require("./routes/postRoutes");
const fetchPosts = require('./routes/fetchPosts'); 
const notificationRoutes = require('./routes/notificationRoutes');
const profileRoutes = require("./routes/profileRoutes"); 
app.use("/auth", authRoutes);
app.use("/api/posts", postRoutes); // <-- Add this line
app.use("/api", profileRoutes);
app.use('/api/posts', fetchPosts);
app.use('/api', trendingRoutes);
app.use("/api", followRoutes);
app.use('/api', notificationRoutes);
// Start Server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});

