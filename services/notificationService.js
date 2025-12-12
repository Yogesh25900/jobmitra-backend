import { io, connectedUsers } from "../index.js"; // Socket.IO server
import { sendEmail } from "../utils/mailer.js";

export const notifyUser = async ({ userId, email, message, subject }) => {
  try {
    // 1️⃣ Socket.IO notification
    const socketId = connectedUsers[userId];
    if (socketId) {
      io.to(socketId).emit("notification", { message });
    }

    // 2️⃣ Send email
    if (email) {
      await sendEmail(
        email,
        subject || "New Notification",
        `<p>${message}</p>`
      );
    }

    console.log(`Notification sent to ${userId}`);
  } catch (err) {
    console.error("Error sending notification:", err.message);
  }
};
