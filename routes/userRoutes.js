import express from 'express';
const router =express.Router();
import upload from  '../middlewares/upload.js';
import {updateUser,getUserDetails} from '../controllers/UserController.js';
import { protect } from '../middlewares/authMiddleware.js';
const uploadFields = upload.fields([
  { name: "profilePicturePath", maxCount: 1 },
  { name: "cv", maxCount: 1 },
  { name: "portfolioFiles", maxCount: 20 } // allow multiple portfolio files
]);

// Routes
router.get("/users", protect,getUserDetails);       // get ALL users

router.get("/users/:id", protect,getUserDetails);
router.put("/users", protect,uploadFields, updateUser);


export default router;