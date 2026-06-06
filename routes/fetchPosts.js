const express = require("express");
const router = express.Router();
const Post = require("../models/post");
const User = require("../models/user");
const { notifyUser, notifyMentionedUsers } = require("../utils/notifyUser");

function isAuthenticated(req, res, next) {
  if (req.session?.user) {
    req.user = req.session.user;
    return next();
  }
  return res.status(401).json({ success: false, message: "Unauthorized" });
}

router.get("/all", async (req, res) => {
  try {
    const posts = await Post.find({}).sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch posts" });
  }
});

router.post("/like/:id", async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    post.likes += 1;
    await post.save();

    await User.updateOne(
      { _id: post.userId, "created_posts.postRef": post._id },
      { $set: { "created_posts.$[elem].likes": post.likes } },
      { arrayFilters: [{ "elem.postRef": post._id }] }
    ).catch(() => {});

    const liker = req.session?.user;
    if (liker && post.userId && post.userId.toString() !== liker._id.toString()) {
      const postLabel = post.title || post.content?.slice(0, 80) || "your post";
      await notifyUser(
        post.userId,
        {
          type: "like",
          fromUser: liker._id,
          fromUsername: liker.username,
          postId: post._id,
          comment: postLabel
        },
        `${liker.username} liked your post`,
        `${liker.username} liked your post: "${postLabel}"`
      );
    }

    res.status(200).json({ success: true, likes: post.likes });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error liking post" });
  }
});

router.post("/comment/:id", isAuthenticated, async (req, res) => {
  const { commentText } = req.body;

  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ success: false, message: "Post not found" });
    }

    const newReply = {
      content: commentText,
      userId: req.user._id,
      username: req.user.username,
      createdAt: new Date()
    };

    post.replies.push(newReply);
    await post.save();

    const actor = await User.findById(req.user._id);
    if (actor) {
      await notifyMentionedUsers(commentText, actor, post._id, "mentioned you in a comment");

      if (post.userId && post.userId.toString() !== req.user._id.toString()) {
        const postLabel = post.title || post.content?.slice(0, 80) || "your post";
        await notifyUser(
          post.userId,
          {
            type: "comment",
            fromUser: req.user._id,
            fromUsername: req.user.username,
            postId: post._id,
            comment: commentText
          },
          `${req.user.username} commented on your post`,
          `${req.user.username} commented on "${postLabel}": "${commentText}"`
        );
      }
    }

    res.status(200).json({ success: true, replies: post.replies });
  } catch (err) {
    console.error("Error adding comment:", err);
    res.status(500).json({ success: false, message: "Error adding comment" });
  }
});

module.exports = router;
