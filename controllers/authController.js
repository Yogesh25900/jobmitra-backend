import User from "../models/User.js";
import Employer from "../models/Employer.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";

import crypto from "crypto";
import { sendEmail } from "../utils/mailer.js";

import dotenv from "dotenv";
dotenv.config();

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export const signup = async (req, res) => {
  try {
    const {
      fname,
      lname,
      email,
      dateOfBirth,
      password,
      phoneNumber,
      roleID,
      profilePicturePath,
      cvPath
    } = req.body;

    if (!fname || !lname || !email || !dateOfBirth || !password || !phoneNumber) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    // Check if email exists
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "Email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      fname,
      lname,
      email,
      dateOfBirth,
      password: hashedPassword,
      phoneNumber,

      isEmailVerified: false,
      roleID: roleID || "candidate",

      // Optional paths
      profilePicturePath: profilePicturePath || "",
      cvPath: cvPath || ""
    });

    const saved = await newUser.save();

    res.status(201).json({
      message: "Signup successful",
      success:true,
      user: saved
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};


export const employerSignup = async (req, res) => {
  try {
    const {
      companyName,
      email,
      phoneNumber,
      password,
      contactName,
      roleID
    } = req.body;

    // Validate required fields
    if (!companyName || !email || !password || !phoneNumber) {
      return res.status(400).json({ message: "Required fields missing" });
    }

    // Check if employer email already exists
    const existingEmployer = await Employer.findOne({ email });
    if (existingEmployer) {
      return res.status(409).json({ message: "Email already exists" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create employer object
    const newEmployer = new Employer({
      companyName,
      email,
      phoneNumber,
      contactName: contactName || "",
      password: hashedPassword,
      roleID: roleID || "employer",
      isEmailVerified: false
    });

    // Save employer
    const savedEmployer = await newEmployer.save();

    res.status(201).json({
      message: "Employer account created successfully",
      success: true,
      employer: savedEmployer
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ error: error.message });
  }
};


export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    res.json({ success:true,token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Server error" });
  }
};



export const googleLoginCandidate = async (req, res) => {
  const { token } = req.body;

  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name, sub: googleId, picture } = payload;
    const [fname, ...lnameParts] = name.split(" ");
    const lname = lnameParts.join(" ");

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        fname,
        lname,
        email,
        googleId,
        googleProfilePicture: picture,
        isEmailVerified: true,
      });
    }

    const jwtToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
    res.status(200).json({ success: true, token: jwtToken, user });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: "Invalid Google Token" });
  }
};

export const googleLoginEmployer = async (req, res) => {
  const { token } = req.body;

  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name, sub: googleId, picture } = payload;

    let employer = await Employer.findOne({ email });
    if (!employer) {
      employer = await Employer.create({
        companyName: name || email.split('@')[0],
        email,
        googleId,
        logoPath: picture,
        password: Math.random().toString(36).slice(-8), // random password
      });
    }

const jwtToken = jwt.sign({ id: employer._id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });
res.status(200).json({ success: true, token: jwtToken, employer });
  } catch (err) {
    console.error(err);
    res.status(400).json({ success: false, message: "Invalid Google Token" });
  }
};




// ---------------- Employer Login ----------------
export const loginEmployer = async (req, res) => {
  const { email, password } = req.body;
  try {
    // Find employer by email
    const employer = await Employer.findOne({ email });
    if (!employer) return res.status(400).json({ success: false, message: "Invalid credentials" });

    // Compare password
    const isMatch = await bcrypt.compare(password, employer.password);
    if (!isMatch) return res.status(400).json({ success: false, message: "Invalid credentials" });

    // Generate JWT token
    const token = jwt.sign(
      { id: employer._id, role: "employer" },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );

    // Return response
    res.json({
      success: true,
      token,
      employer: {
        id: employer._id,
        companyName: employer.companyName,
        email: employer.email,
        website: employer.website,
        industry: employer.industry,
        location: employer.location,
        logoPath: employer.logoPath,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};



const otpStore = new Map();
export const forgotPassword = async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, message: "Email is required" });

  try {
    const user = await User.findOne({ email }) || await Employer.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const otp = Math.floor(100000 + Math.random() * 900000); // 6-digit OTP
    const expiry = Date.now() + 10 * 60 * 1000; // 10 minutes

    // Save OTP in memory
    otpStore.set(email, { otp, expiry, type: user instanceof Employer ? 'employer' : 'candidate' });

    // Send OTP email
    await sendEmail(email,
      "JobMitra OTP Verification",
      `<p>Your JobMitra OTP is: <strong>${otp}</strong></p>

      <p>This OTP expires in 10 minutes.</p>`);

    res.json({ success: true, message: "OTP sent to your email" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const verifyOTP = (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ success: false, message: "Email and OTP required" });

  const record = otpStore.get(email);
  if (!record) return res.status(400).json({ success: false, message: "OTP not found, request again" });

  if (Date.now() > record.expiry) {
    otpStore.delete(email);
    return res.status(400).json({ success: false, message: "OTP expired" });
  }

  if (Number(otp) !== record.otp) {
    return res.status(400).json({ success: false, message: "Invalid OTP" });
  }

  // OTP is valid — optionally remove it from store
  otpStore.delete(email);

  res.json({ success: true, message: "OTP verified, you can reset password", type: record.type });
};

export const resetPassword = async (req, res) => {
  const { email, newPassword, type } = req.body;
console.log(req.body);

  console.log(email, newPassword, type);

  if (!email || !newPassword || !type) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }

  if (!['candidate', 'employer'].includes(type)) {
    return res.status(400).json({ success: false, message: "Invalid user type" });
  }

  try {
    let user;
    if (type === "candidate") {
      user = await User.findOne({ email });
    } else if (type === "employer") {
      user = await Employer.findOne({ email });
    }

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();

    res.json({ success: true, message: "Password has been reset" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};
