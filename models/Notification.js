import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

  type: {
    type: String,
    enum: ["job", "message", "system", "shortlisted", "rejected"],
    required: true
  },

  message: { type: String, required: true },

  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: "Application" },

  isRead: { type: Boolean, default: false },

  isArchived: { type: Boolean, default: false },

  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Notification", notificationSchema);
