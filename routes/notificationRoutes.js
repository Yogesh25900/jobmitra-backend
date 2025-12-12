import express from "express";
import { getUserNotifications ,toggleRead,archiveNotification,deleteNotification} from "../controllers/notificationController.js";

const router = express.Router();

// If using auth middleware
// import { authMiddleware } from "../middleware/auth.js";

// Get notifications for a user
// router.get("/:userId", authMiddleware, getUserNotifications);
router.get("/:userId", getUserNotifications);

router.patch("/:id/toggle-read", toggleRead);

router.patch("/:id/archive", archiveNotification);
router.delete("/:id", deleteNotification);


export default router;
