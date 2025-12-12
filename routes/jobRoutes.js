import express from 'express';
import { createJob,getJobs,getJobDetails ,getJobsByEmployer} from '../controllers/jobController.js';
import upload from "../middlewares/upload.js";
import { protectEmployer } from '../middlewares/protectEmployer.js';
const router = express.Router();


router.post("/post-job", protectEmployer,upload.single("companyProfilePicPath"),createJob);
router.get("/jobs", getJobs);
router.get('/viewjob/:id',getJobDetails)
router.get("/employer/jobs", protectEmployer, getJobsByEmployer); // fetch only their jobs



export default router;