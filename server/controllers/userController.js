const Users = require("../models/userModel");
const bcrypt = require("bcrypt");
const Group = require('../models/groupModel');

module.exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await Users.findOne({ username });
    if (!user)
      return res.json({ msg: "Incorrect Username or Password", status: false });
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid)
      return res.json({ msg: "Incorrect Username or Password", status: false });
    user.isOnline = true;
    await user.save();
    const userObj = user.toObject();
    delete userObj.password;
    return res.json({ status: true, user: userObj });
  } catch (ex) {
    next(ex);
  }
};

module.exports.register = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const usernameCheck = await Users.findOne({ username });
    if (usernameCheck)
      return res.json({ msg: "Username already exist", status: false });
    const emailCheck = await Users.findOne({ email });
    if (emailCheck)
      return res.json({ msg: "Email already exist", status: false });
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await Users.create({
      email,
      username,
      password: hashedPassword,
    });
    const userObj = user.toObject();
    delete userObj.password;
    return res.json({ status: true, user: userObj });
  } catch (ex) {
    next(ex);
  }
};

module.exports.getAllUsers = async (req, res, next) => {
  try {
    const { skip, limit } = req.query;
    const users = await Users.find({ _id: { $ne: req.params.id } })
      .select(["email", "username", "avatarImage", "isOnline", "lastSeen", "_id"])
      .skip(Number(skip) || 0)
      .limit(Number(limit) || 0);
    return res.json(users);
  } catch (ex) {
    next(ex);
  }
};

module.exports.setAvatar = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const avatarImage = req.body.image;
    const userData = await Users.findByIdAndUpdate(
      userId,
      {
        isAvatarImageSet: true,
        avatarImage,
      },
      { new: true }
    );
    if (!userData) {
      return res.status(404).json({ msg: "User not found", isSet: false });
    }
    return res.json({
      isSet: userData.isAvatarImageSet,
      image: userData.avatarImage,
    });
  } catch (ex) {
    next(ex);
  }
};

module.exports.logOut = async (req, res, next) => {
  try {
    if (!req.params.id) return res.status(400).json({ msg: "User id is required" });
    if (global.onlineUsers) {
      global.onlineUsers.delete(req.params.id);
    }
    await Users.findByIdAndUpdate(req.params.id, {
      isOnline: false,
      lastSeen: new Date(),
    });
    return res.status(200).json({ status: true, msg: "Logged out successfully" });
  } catch (ex) {
    next(ex);
  }
};

module.exports.getCurrentUser = async (req, res, next) => {
  try {
    const user = await Users.findById(req.params.id).select("-password").lean();
    if (!user) {
      return res.status(404).json({ status: false, msg: "User not found" });
    }
    return res.json({ status: true, user });
  } catch (ex) {
    next(ex);
  }
};

module.exports.getUserById = async (req, res, next) => {
  try {
    const user = await Users.findById(req.params.id).select([
      "email",
      "username",
      "avatarImage",
      "_id"
    ]);
    if (!user) return res.status(404).json({ msg: "User not found" });
    return res.json(user);
  } catch (ex) {
    next(ex);
  }
};

// Create Group Controller
module.exports.createGroup = async (req, res, next) => {
  try {
    const { name, members, avatar, createdBy } = req.body;
    if (!name || !members || !createdBy) {
      return res.status(400).json({ msg: 'Missing required fields' });
    }
    const group = await Group.create({
      name,
      members,
      avatar: avatar || '',
      createdBy,
    });
    return res.status(201).json(group);
  } catch (error) {
    next(error);
  }
};

// Get Groups for a User
module.exports.getUserGroups = async (req, res, next) => {
  try {
    const userId = req.params.id;
    const groups = await Group.find({ members: userId })
      .select(["_id", "name", "avatar", "members"])
      .populate('members', 'username avatarImage _id')
      .lean();
    return res.json(groups);
  } catch (error) {
    next(error);
  }
};

// Get Group by ID
module.exports.getGroupById = async (req, res, next) => {
  try {
    const groupId = req.params.id;
    const group = await Group.findById(groupId)
      .populate('members', 'username avatarImage _id email')
      .populate('createdBy', 'username avatarImage _id')
      .lean();

    if (!group) {
      return res.status(404).json({ msg: "Group not found" });
    }

    // Get message count for this group
    const Messages = require("../models/messageModel");
    const messageCount = await Messages.countDocuments({ to: groupId });

    // Get last message
    const lastMessage = await Messages.findOne({ to: groupId })
      .sort({ createdAt: -1 })
      .select('message createdAt')
      .lean();

    const groupWithStats = {
      ...group,
      messageCount,
      lastMessage: lastMessage ? {
        text: lastMessage.message.text,
        createdAt: lastMessage.createdAt
      } : null
    };

    return res.json(groupWithStats);
  } catch (error) {
    next(error);
  }
};
