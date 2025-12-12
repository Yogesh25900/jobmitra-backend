import express from "express";
import multer from "multer";
import { uploadCV } from "../controllers/cvController.js";

const router = express.Router();

// Save uploaded PDFs to /uploads folder
const storage = multer.diskStorage({
  destination: "./uploads/",
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage });

router.post("/upload", upload.single("cv"), uploadCV);

export default router;
