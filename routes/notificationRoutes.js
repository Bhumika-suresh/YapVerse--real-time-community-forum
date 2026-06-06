const express = require("express");
const router = express.Router();
const User = require("../models/user");
const { notifyUser } = require("../utils/notifyUser");

const isAuthenticated = (req, res, next) => {
  if (!req.session?.user?._id) {
    return res.status(401).json({ success: false, message: "Unauthorized - Please login first" });
  }
  req.user = req.session.user;
  next();
};

router.post("/tag", isAuthenticated, async (req, res) => {
  const { taggedUsername, comment, postId } = req.body;

  if (!taggedUsername || !comment || !postId) {
    return res.status(400).json({ success: false, message: "Missing required fields" });
  }

  try {
    const taggedUser = await User.findOne({ username: taggedUsername });
    if (!taggedUser) return res.status(404).json({ success: false, message: "Tagged user not found" });

    await notifyUser(
      taggedUser._id,
      {
        type: "mention",
        fromUser: req.user._id,
        fromUsername: req.user.username,
        comment,
        postId
      },
      `${req.user.username} mentioned you`,
      `${req.user.username} mentioned you in a post: "${comment}"`
    );

    res.json({ success: true });
  } catch (err) {
    console.error("Error tagging user:", err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

router.get("/notifications", isAuthenticated, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id).select("notifications");
    if (!currentUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const notifications = (currentUser.notifications || [])
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    res.json({ success: true, notifications });
  } catch (err) {
    console.error("Error fetching notifications:", err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

router.post("/notifications/reply", isAuthenticated, async (req, res) => {
  try {
    const { notificationId, reply } = req.body;
    const replierId = req.user._id;

    const originalUser = await User.findOne({ "notifications._id": notificationId });
    if (!originalUser) {
      return res.status(404).json({ success: false, message: "Original notification not found" });
    }

    const originalNotification = originalUser.notifications.id(notificationId);
    if (!originalNotification) {
      return res.status(404).json({ success: false, message: "Notification not found" });
    }

    const taggerUsername = originalNotification.fromUsername;
    const replier = await User.findById(replierId);
    const tagger = await User.findOne({ username: taggerUsername });

    if (!replier || !tagger) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await notifyUser(
      tagger._id,
      {
        type: "reply_received",
        fromUser: replier._id,
        fromUsername: replier.username,
        comment: originalNotification.comment,
        reply
      },
      `${replier.username} replied to you`,
      `${replier.username} replied to your comment: "${reply}"`
    );

    await notifyUser(
      replier._id,
      {
        type: "reply_sent",
        fromUser: tagger._id,
        fromUsername: tagger.username,
        comment: originalNotification.comment,
        reply
      },
      `You replied to ${tagger.username}`,
      `You replied to ${tagger.username}: "${reply}"`
    );

    res.status(200).json({ success: true, message: "Reply sent and tagger notified." });
  } catch (err) {
    console.error("Unhandled error:", err);
    res.status(500).json({ success: false, message: "Server error while sending reply." });
  }
});

module.exports = router;
