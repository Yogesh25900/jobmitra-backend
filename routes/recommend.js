import express from 'express';
import { recommendJobs } from '../controllers/recommendController.js';
import { protect} from '../middlewares/authMiddleware.js';

const router = express.Router();

// Route for candidate-specific recommendations
router.get('/:candidateId',protect, recommendJobs);

export default router; // ✅ default export
    