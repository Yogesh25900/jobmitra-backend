import express from "express";
const router = express.Router();
import upload from "../middlewares/upload.js"; // your multer config
import { createEmployer, getEmployerById, updateEmployer,getEmployerStats  } from "../controllers/employerController.js";
import { loginEmployer } from "../controllers/authController.js";
import { protect } from "../middlewares/authMiddleware.js"; // optional, if only logged-in users can update

// Single file upload for company logo
const uploadLogo = upload.single("companyProfilePicPath");

// ---------------- Routes ----------------

// Create new employer (signup)
router.post("/employers", uploadLogo, createEmployer);

// Get employer details by ID
router.get("/employers/:id", getEmployerById);

// Update employer details (with optional logo upload)
router.put("/employers/:id", protect, uploadLogo, updateEmployer);

router.get("/employer/:employerId/stats", getEmployerStats);


router.post("/employer/login", loginEmployer);

export default router;
