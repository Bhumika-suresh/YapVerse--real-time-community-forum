const express = require("express");
const router = express.Router();
const User = require("../models/user");
const { notifyUser } = require("../utils/notifyUser");

// Route to get all users except the logged-in user (for the following page)
router.get("/users", async (req, res) => {
  try {
    // Ensure that the user is logged in
    if (!req.session.user) {
      return res.status(401).send("You need to be logged in.");
    }

    // Get the currently logged-in user's _id from the session
    const currentUser = req.session.user;

    // Retrieve all users except the logged-in user
    const users = await User.find({ _id: { $ne: currentUser._id } })
      .select("username description profileImage followers following followRequests");

    res.json(users); // Send the list of users to the client
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// Route to follow another user
/*router.post("/follow/:userId", async (req, res) => {
  try {
    // Ensure that the user is logged in
    if (!req.session.user) {
      return res.status(401).send("You need to be logged in.");
    }

    // Get the current user's information from the session
    const currentUser = req.session.user;

    // Find the current user in the database (to get the Mongoose instance)
    const currentUserInDb = await User.findById(currentUser._id);

    // Find the user to follow by their ID
    const userToFollow = await User.findById(req.params.userId);

    if (!userToFollow) {
      return res.status(404).send("User not found");
    }

    // Check if the current user is trying to follow themselves
    if (currentUserInDb._id.toString() === userToFollow._id.toString()) {
      return res.status(400).send("You cannot follow yourself.");
    }

    // Initialize the following and followers arrays if undefined
    currentUserInDb.following = currentUserInDb.following || [];
    userToFollow.followers = userToFollow.followers || [];

    // Add to following list of the current user and followers list of the target user
    if (!currentUserInDb.following.includes(userToFollow._id)) {
      currentUserInDb.following.push(userToFollow._id);
      await currentUserInDb.save(); // Save the changes for the current user
    }

    if (!userToFollow.followers.includes(currentUserInDb._id)) {
      userToFollow.followers.push(currentUserInDb._id);
      await userToFollow.save(); // Save the changes for the user being followed
    }

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});*/
router.post("/follow/:userId", async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).send("You need to be logged in.");
    }

    const currentUser = req.session.user;
    const currentUserInDb = await User.findById(currentUser._id);
    const userToFollow = await User.findById(req.params.userId);

    if (!userToFollow) {
      return res.status(404).send("User not found");
    }

    if (currentUserInDb._id.toString() === userToFollow._id.toString()) {
      return res.status(400).send("You cannot follow yourself.");
    }

    currentUserInDb.following = currentUserInDb.following || [];
    userToFollow.followers = userToFollow.followers || [];

    const isFollowing = currentUserInDb.following.includes(userToFollow._id);

    if (isFollowing) {
      // Unfollow logic
      currentUserInDb.following = currentUserInDb.following.filter(
        id => id.toString() !== userToFollow._id.toString()
      );
      userToFollow.followers = userToFollow.followers.filter(
        id => id.toString() !== currentUserInDb._id.toString()
      );
    } else {
      // Follow logic
      currentUserInDb.following.push(userToFollow._id);
      userToFollow.followers.push(currentUserInDb._id);
    }

    await currentUserInDb.save();
    await userToFollow.save();

    res.json({ success: true, isFollowing: !isFollowing });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

router.post("/follow/request/:userId", async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ success: false, message: "You need to be logged in." });
    }

    const currentUser = await User.findById(req.session.user._id);
    const userToRequest = await User.findById(req.params.userId);

    if (!currentUser || !userToRequest) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (currentUser._id.toString() === userToRequest._id.toString()) {
      return res.status(400).json({ success: false, message: "You cannot follow yourself." });
    }

    currentUser.following = currentUser.following || [];
    userToRequest.followRequests = userToRequest.followRequests || [];

    const isFollowing = currentUser.following.some(
      id => id.toString() === userToRequest._id.toString()
    );
    if (isFollowing) {
      return res.json({ success: true, isFollowing: true, isRequested: false });
    }

    const alreadyRequested = userToRequest.followRequests.some(
      request => request.fromUser && request.fromUser.toString() === currentUser._id.toString()
    );

    if (!alreadyRequested) {
      userToRequest.followRequests.push({
        fromUser: currentUser._id,
        fromUsername: currentUser.username
      });
      await userToRequest.save();

      await notifyUser(
        userToRequest._id,
        {
          type: "follow_request",
          fromUser: currentUser._id,
          fromUsername: currentUser.username
        },
        `${currentUser.username} sent you a follow request`,
        `${currentUser.username} wants to follow you on YapVerse.`
      );
    }

    res.json({ success: true, isFollowing: false, isRequested: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

router.get("/follow/requests", async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ success: false, requests: [] });
    }

    const currentUser = await User.findById(req.session.user._id)
      .select("followRequests")
      .populate("followRequests.fromUser", "username description profileImage");
    res.json({ success: true, requests: currentUser.followRequests || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, requests: [] });
  }
});

router.post("/follow/requests/:requesterId/accept", async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ success: false, message: "You need to be logged in." });
    }

    const currentUser = await User.findById(req.session.user._id);
    const requester = await User.findById(req.params.requesterId);

    if (!currentUser || !requester) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    currentUser.followers = currentUser.followers || [];
    currentUser.followRequests = currentUser.followRequests || [];
    requester.following = requester.following || [];

    if (!currentUser.followers.some(id => id.toString() === requester._id.toString())) {
      currentUser.followers.push(requester._id);
    }

    if (!requester.following.some(id => id.toString() === currentUser._id.toString())) {
      requester.following.push(currentUser._id);
    }

    currentUser.followRequests = currentUser.followRequests.filter(
      request => request.fromUser && request.fromUser.toString() !== requester._id.toString()
    );

    await currentUser.save();
    await requester.save();

    await notifyUser(
      requester._id,
      {
        type: "follow_accepted",
        fromUser: currentUser._id,
        fromUsername: currentUser.username
      },
      `${currentUser.username} accepted your follow request`,
      `${currentUser.username} accepted your follow request on YapVerse.`
    );

    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

router.delete("/follow/requests/:requesterId", async (req, res) => {
  try {
    if (!req.session.user) {
      return res.status(401).json({ success: false, message: "You need to be logged in." });
    }

    const currentUser = await User.findById(req.session.user._id);
    if (!currentUser) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    currentUser.followRequests = (currentUser.followRequests || []).filter(
      request => request.fromUser && request.fromUser.toString() !== req.params.requesterId
    );

    await currentUser.save();
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

router.get("/follow/status/:userId", async (req, res) => {
  try {
    if (!req.session.user) return res.json({ isFollowing: false, isRequested: false });

    const currentUser = await User.findById(req.session.user._id);
    const targetUser = await User.findById(req.params.userId).select("followRequests");
    const isFollowing = (currentUser.following || []).some(
      id => id.toString() === req.params.userId
    );
    const isRequested = (targetUser?.followRequests || []).some(
      request => request.fromUser && request.fromUser.toString() === currentUser._id.toString()
    );
    res.json({ isFollowing, isRequested });
  } catch (err) {
    console.error(err);
    res.status(500).json({ isFollowing: false, isRequested: false });
  }
});



module.exports = router;
