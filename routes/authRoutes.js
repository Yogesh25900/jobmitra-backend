import express from "express";
import { signup, login ,loginEmployer,employerSignup,
    forgotPassword, resetPassword,
    
    googleLoginCandidate,googleLoginEmployer,verifyOTP} from "../controllers/authController.js";
const router = express.Router();

router.post("/signup/candidate", signup);
router.post("/signup/employer", employerSignup);
    
router.post("/login/candidate", login);
router.post("/login/employer", loginEmployer);

router.post("/google-login/candidate",googleLoginCandidate,);
router.post("/google-login/employer",googleLoginEmployer,);

router.post("/forgot-password", forgotPassword);
router.post('/verify-otp', verifyOTP);

router.post("/reset-password", resetPassword);

export default router;
