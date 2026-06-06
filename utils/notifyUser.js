const User = require("../models/user");
const { sendNotificationEmail } = require("./email");

async function notifyUser(userId, notification, emailSubject, emailMessage) {
  if (!userId) return;

  const user = await User.findById(userId);
  if (!user) return;

  user.notifications.unshift({
    ...notification,
    createdAt: new Date(),
    isRead: false
  });

  await user.save();

  if (user.email && emailSubject && emailMessage) {
    await sendNotificationEmail(user.email, emailSubject, emailMessage);
  }
}

async function notifyMentionedUsers(text, actor, postId, emailVerb) {
  const mentionedUsernames = text.match(/@(\w+)/g);
  if (!mentionedUsernames) return;

  const seen = new Set();
  for (const tag of mentionedUsernames) {
    const username = tag.substring(1).toLowerCase();
    if (seen.has(username) || username === actor.username.toLowerCase()) continue;
    seen.add(username);

    const mentionedUser = await User.findOne({ username: new RegExp(`^${username}$`, "i") });
    if (!mentionedUser) continue;

    await notifyUser(
      mentionedUser._id,
      {
        type: "mention",
        fromUser: actor._id,
        fromUsername: actor.username,
        postId,
        comment: text
      },
      `${actor.username} mentioned you`,
      `${actor.username} ${emailVerb}: "${text}"`
    );
  }
}

module.exports = { notifyUser, notifyMentionedUsers };
