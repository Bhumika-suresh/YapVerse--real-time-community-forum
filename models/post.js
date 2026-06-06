const mongoose = require("mongoose");

const postSchema = new mongoose.Schema({
  // Removed required from title and userId
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "user" },
  title: { type: String },
  content: { type: String, required: true },
  category: { type: String, required: true },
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
  replies: [{
    content: { type: String, required: true },
    username:{ type:String},
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "user" }, // Store the user who made the comment
    createdAt: { type: Date, default: Date.now }, // Optional: If you want to store the timestamp of the comment
  }]
}, { timestamps: true });

module.exports = mongoose.model("Post", postSchema);
