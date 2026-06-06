const express = require('express');
const router = express.Router();
const Post = require('../models/post'); // Adjust path if needed
const User = require('../models/user');

// GET trending posts sorted by likes (highest first)
router.get("/trending", async (req, res) => {
  try {
    const trendingPosts = await Post.find({})
      .sort({ likes: -1, createdAt: -1 })
      .limit(20);
    res.json(trendingPosts);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch trending posts" });
  }
});
// LIKE a post
router.post('/posts/:id/like', async (req, res) => {
    try {
        const postId = req.params.id;
        const updated = await Post.findByIdAndUpdate(postId, { $inc: { likes: 1 } }, { new: true });
        res.json({ success: true, likes: updated.likes });
    } catch (err) {
        res.status(500).json({ error: 'Failed to like post' });
    }
});
// POST a comment
// POST a comment
/*router.post('/posts/:id/comment', async (req, res) => {
  try {
      const { commentText } = req.body;
      const postId = req.params.id;

      if (!commentText || commentText.trim() === '') {
          return res.status(400).json({ error: 'Comment cannot be empty' });
      }

      const newComment = {
          username: "Anonymous", // Replace with actual username when authentication is implemented
          content: commentText.trim()
      };

      // Detect @username mentions in the comment
      const mentionedUsernames = commentText.match(/@(\w+)/g); // Find all mentions e.g., ['@john', '@jane']
      
      if (mentionedUsernames) {
          for (const tag of mentionedUsernames) {
              const username = tag.substring(1); // Remove '@'
              const mentionedUser = await User.findOne({ username });

              if (mentionedUser) {
                  mentionedUser.notifications.push({
                      type: 'mention',
                      from: "Anonymous", // Replace with actual username if available
                      postId,
                      comment: commentText,
                      reply: '', // Reply will be updated once they reply
                      createdAt: new Date()
                  });

                  await mentionedUser.save(); // Save the updated notifications
              }
          }
      }

      // Update the post with the new comment
      const updatedPost = await Post.findByIdAndUpdate(
          postId,
          { $push: { replies: newComment } },
          { new: true }
      );

      res.json({ success: true, replies: updatedPost.replies });
  } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to add comment' });
  }
});*/
/*router.post('/posts/:id/comment', async (req, res) => {
  try {
      const { commentText } = req.body;
      const postId = req.params.id;

      if (!commentText || commentText.trim() === '') {
          return res.status(400).json({ error: 'Comment cannot be empty' });
      }

      // Use authenticated user's username instead of "Anonymous"
      const newComment = {
          username: req.user.username, // This gets the logged-in user's username
          content: commentText.trim()
      };

      // Detect @username mentions in the comment
      const mentionedUsernames = commentText.match(/@(\w+)/g); // Find all mentions e.g., ['@john', '@jane']
      
      if (mentionedUsernames) {
          for (const tag of mentionedUsernames) {
              const username = tag.substring(1); // Remove '@'
              const mentionedUser = await User.findOne({ username });

              if (mentionedUser) {
                  mentionedUser.notifications.push({
                      type: 'mention',
                      from: req.user.username, // Use the logged-in user's username here
                      postId,
                      comment: commentText,
                      reply: '', // Reply will be updated once they reply
                      createdAt: new Date()
                  });

                  await mentionedUser.save(); // Save the updated notifications
              }
          }
      }

      // Update the post with the new comment
      const updatedPost = await Post.findByIdAndUpdate(
          postId,
          { $push: { replies: newComment } },
          { new: true }
      );

      res.json({ success: true, replies: updatedPost.replies });
  } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to add comment' });
  }
});*/
router.post('/posts/:id/comment', async (req, res) => {
    try {
        const { commentText } = req.body;
        const postId = req.params.id;
  
        if (!commentText || commentText.trim() === '') {
            return res.status(400).json({ error: 'Comment cannot be empty' });
        }
  
        // Use authenticated user's username instead of "Anonymous"
        const newComment = {
            username: req.user.username, // This gets the logged-in user's username
            content: commentText.trim()
        };
  
        // Detect @username mentions in the comment
        const mentionedUsernames = commentText.match(/@(\w+)/g); // Find all mentions e.g., ['@john', '@jane']
        
        if (mentionedUsernames) {
            for (const tag of mentionedUsernames) {
                const username = tag.substring(1); // Remove '@'
                const mentionedUser = await User.findOne({ username });
  
                if (mentionedUser) {
                    mentionedUser.notifications.push({
                        type: 'mention',
                        fromUsername: req.user.username, // Use the logged-in user's username here
                        postId,
                        comment: commentText,
                        reply: '', // Reply will be updated once they reply
                        createdAt: new Date()
                    });
  
                    await mentionedUser.save(); // Save the updated notifications
                }
            }
        }
  
        // Update the post with the new comment
        const updatedPost = await Post.findByIdAndUpdate(
            postId,
            { $push: { replies: newComment } },
            { new: true }
        );
  
        res.json({ success: true, replies: updatedPost.replies });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to add comment' });
    }
  });
  

module.exports = router;
