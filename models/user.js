const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  description: {
    type: String,
    default: "Passionate developer exploring new technologies!\nLoves working on open-source and sharing knowledge!"
  },
  profileImage: { type: String, default: null },
  otp: { type: String, default: null },
  otpExpiry: { type: Date, default: null },
  created_posts: [
    {
      title: { type: String },
      content: { type: String },
      category: { type: String },
      image: { type: String },
      postType: { type: String, enum: ["post", "poll"], default: "post" },
      pollOptions: [
        {
          text: { type: String },
          votes: { type: Number, default: 0 }
        }
      ],
      tags: [String],
      views: { type: Number, default: 0 },
      likes: { type: Number, default: 0 },
      replies: [{ type: mongoose.Schema.Types.ObjectId, ref: "Reply" }],
      createdAt: { type: Date, default: Date.now },
      updatedAt: { type: Date, default: Date.now }
    }
  ],
  notifications: [
    {
      type: {
        type: String,
        enum: ['mention', 'comment', 'like', 'follow', 'follow_request', 'follow_accepted', 'question', 'reply_sent', 'reply_received']
      },
      fromUser: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      fromUsername: { type: String },
      postId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post' },
      comment: String,
      reply: String,
      createdAt: { type: Date, default: Date.now },
      isRead: { type: Boolean, default: false }
    }
  ],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  followers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  followRequests: [
    {
      fromUser: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      fromUsername: { type: String },
      createdAt: { type: Date, default: Date.now }
    }
  ]
});

module.exports = mongoose.model("User", userSchema);

