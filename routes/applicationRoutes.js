// routes/application.routes.js
import express from "express";
import { applyForJob, getApplicantsForJob,getApplicantsWithScore,
    shortlistApplicant,rejectApplicant,getApplicationById } from "../controllers/applicationController.js";
import { getUserNotifications } from "../controllers/notificationController.js"; // <-- new

import { protect } from "../middlewares/authMiddleware.js";
const router = express.Router();

router.post("/:jobId", protect, applyForJob);

// GET /api/applications/:jobId/applicants
router.get("/:jobId/applicants", protect, getApplicantsForJob);

// Shortlist an applicant
router.put("/:id/shortlist", protect, shortlistApplicant);

// Reject an applicant
router.put("/:id/reject", protect, rejectApplicant);

// GET /api/applications/:applicantId
router.get("/:id", protect, getApplicationById);

router.get("/notifications", protect, getUserNotifications);

router.get("/jobs/:jobId/applicants/scored", getApplicantsWithScore);


export default router;
