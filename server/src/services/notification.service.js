const User = require("../models/user.model");
const Notification = require("../models/notification.model");

async function notifyTeam({ type, title, message }) {
  const recipients = await User.find({
    [`notificationPreferences.${type}`]: { $ne: false },
  }).select("_id");

  if (!recipients.length) return;

  await Notification.insertMany(
    recipients.map((user) => ({
      recipient: user._id,
      type,
      title,
      message,
    }))
  );
}

module.exports = { notifyTeam };