import Notification from "../models/Notification.js";

// GET /api/applications/notifications
export const getUserNotifications = async (req, res) => {
 try {
    const { userId } = req.params;
    const { filter } = req.query;

    let query = { userId };

    if (filter === "unread") query.isRead = false;
    if (filter === "job") query.type = "job";
    if (filter === "messages") query.type = "message";
    if (filter === "archived") query.isArchived = true;

    const notifications = await Notification.find(query)
      .populate({
        path: "applicationId",
        populate: {
          path: "jobId",
          select: "jobTitle companyName"
        }
      })
      .sort({ createdAt: -1 });

    res.json({ success: true, notifications });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const toggleRead = async (req, res) => {
  try {
    const n = await Notification.findById(req.params.id);
    if (!n) return res.status(404).json({ success: false, message: "Not found" });

    n.isRead = !n.isRead;
    await n.save();

    res.json({ success: true, notification: n });

  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};


/**
 * PATCH /api/notifications/:id/archive
 */
export const archiveNotification = async (req, res) => {
  try {
    const n = await Notification.findById(req.params.id);
    if (!n) return res.status(404).json({ success: false, message: "Not found" });

    n.isArchived = true;
    await n.save();

    res.json({ success: true });

  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// DELETE /api/notifications/:id
export const deleteNotification = async (req, res) => {
  try {
    const n = await Notification.findByIdAndDelete(req.params.id);
    if (!n) return res.status(404).json({ success: false, message: "Not found" });

    res.json({ success: true, message: "Notification deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};
