const mongoose = require("mongoose");
const Notification = require("../models/notification.model");

const getNotifications = async (req, res) => {
  const filter = { recipient: req.user._id };

  const [notifications, unreadCount] = await Promise.all([
    Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(30)
      .lean(),
    Notification.countDocuments({ ...filter, readAt: null }),
  ]);

  res.status(200).json({
    success: true,
    data: notifications,
    unreadCount,
  });
};

const markNotificationRead = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(200).json({
      success: false,
      message: "Invalid notification ID.",
    });
  }

  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { $set: { readAt: new Date() } },
    { new: true }
  );

  if (!notification) {
    return res.status(404).json({
      success: false,
      message: "Notification not found.",
    });
  }

  res.status(200).json({ success: true, data: notification });
};

const markAllNotificationsRead = async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, readAt: null },
    { $set: { readAt: new Date() } }
  );

  res.status(200).json({
    success: true,
    message: "All notifications marked as read.",
  });
};

module.exports = {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};