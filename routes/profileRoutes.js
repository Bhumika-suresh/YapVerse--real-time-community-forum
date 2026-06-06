const express = require("express");
const router = express.Router();
const User = require("../models/user");
const Post = require("../models/post");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadDir = path.join(__dirname, "..", "public", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `profile-${Date.now()}${path.extname(file.originalname)}`),
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image uploads are allowed"));
    }
    cb(null, true);
  },
});

function isAuthenticated(req, res, next) {
  if (!req.session?.user?._id) {
    return res.status(401).json({ message: "User not authenticated" });
  }
  req.user = req.session.user;
  next();
}

router.get("/profile", isAuthenticated, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const createdPosts = await Post.find({ userId: user._id }).sort({ createdAt: -1 });

    res.status(200).json({
      username: user.username,
      email: user.email,
      description: user.description || "",
      profileImage: user.profileImage,
      followers: user.followers?.length || 0,
      following: user.following?.length || 0,
      createdPosts
    });
  } catch (error) {
    console.error("Error fetching user profile:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});

router.put("/profile", isAuthenticated, upload.single("profileImage"), async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (typeof req.body.description === "string") {
      user.description = req.body.description.trim().slice(0, 280);
    }

    if (req.file) {
      user.profileImage = req.file.filename;
    }

    await user.save();

    res.status(200).json({
      message: "Profile updated successfully",
      username: user.username,
      email: user.email,
      description: user.description || "",
      profileImage: user.profileImage,
      followers: user.followers?.length || 0,
      following: user.following?.length || 0
    });
  } catch (error) {
    console.error("Error updating user profile:", error);
    res.status(500).json({ message: "Could not update profile" });
  }
});

module.exports = router;
