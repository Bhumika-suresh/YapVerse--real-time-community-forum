const express = require("express");
const router = express.Router();
const Post = require("../models/post");
const User = require("../models/user");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const { notifyUser, notifyMentionedUsers } = require("../utils/notifyUser");

const uploadDir = path.join(__dirname, "..", "public", "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});
const upload = multer({ storage });

// Authentication middleware
function isAuthenticated(req, res, next) {
  if (req.session && req.session.user) {
    req.user = req.session.user;
    next();
  } else {
    return res.status(401).json({ success: false, message: "Unauthorized - Please login first" });
  }
}

router.post("/", isAuthenticated, upload.single("image"), async (req, res) => {
  try {
    const { category, content, title, tags, postType } = req.body;
    const image = req.file ? req.file.filename : null;
    let pollOptions = [];

    const userId = req.user._id;

    if (!userId) {
      return res.status(400).json({ message: "User ID not found in session" });
    }

    if (!category || !content) {
      return res.status(400).json({ message: "Category and content are required" });
    }

    if (postType === "poll") {
      try {
        const parsedOptions = JSON.parse(req.body.pollOptions || "[]");
        pollOptions = parsedOptions
          .map(option => String(option || "").trim())
          .filter(Boolean)
          .slice(0, 8)
          .map(text => ({ text, votes: 0 }));
      } catch (err) {
        return res.status(400).json({ message: "Invalid poll options" });
      }

      if (pollOptions.length < 2) {
        return res.status(400).json({ message: "Polls need at least two options" });
      }
    }

    // Create the Post document
    const newPost = new Post({
      userId,
      title,
      content,
      category,
      image,
      postType: postType === "poll" ? "poll" : "post",
      pollOptions,
      tags: tags || [],
      views: 0,
      likes: 0,
      replies: [],
    });

    const savedPost = await newPost.save();
    console.log("✅ Post saved to Post collection:", savedPost);

    // Add specific fields of the post to the user's created_posts array
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Embed the entire post data in the user's created_posts array
    user.created_posts.push({
      postRef: savedPost._id,
      title: savedPost.title,
      content: savedPost.content,
      category: savedPost.category,
      image: savedPost.image,
      postType: savedPost.postType,
      pollOptions: savedPost.pollOptions,
      tags: savedPost.tags,
      views: savedPost.views,
      likes: savedPost.likes,
      replies: savedPost.replies,
      createdAt: savedPost.createdAt,
      updatedAt: savedPost.updatedAt
    });

    await user.save();
    console.log("✅ Post data embedded in user document");

    const postLabel = title || content.slice(0, 100);
    const mentionText = `${title || ""} ${content || ""} ${(tags || []).join(" ")}`;
    await notifyMentionedUsers(mentionText, user, savedPost._id, "tagged you in a new question");

    const followers = await User.find({ _id: { $in: user.followers || [] } });
    for (const follower of followers) {
      await notifyUser(
        follower._id,
        {
          type: "question",
          fromUser: user._id,
          fromUsername: user.username,
          postId: savedPost._id,
          comment: postLabel
        },
        `${user.username} posted a new question`,
        `${user.username} posted a new question: "${postLabel}"`
      );
    }

    res.status(200).json({ message: "Post created successfully", savedPost });
  } catch (error) {
    console.error("❌ Error in post creation:", error);
    res.status(500).json({ message: "Internal Server Error" });
  }
});
module.exports = router;

