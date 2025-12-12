import Application from "../models/Application.js";
import { io, connectedUsers } from "../server.js";
import Notification from "../models/Notification.js"; // <-- new
import axios from "axios";
import { sendEmail } from "../utils/mailer.js";

export const applyForJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const userId = req.user.id; // from auth middleware
    const { coverLetter, experience, authorization } = req.body;

    // prevent duplicate apply
    const existing = await Application.findOne({ jobId, userId });
    if (existing) {
      return res.status(400).json({ success: false, message: "Already applied" });
    }

    const application = await Application.create({
      jobId,
      userId,
      coverLetter,
      experience,
      authorization
    });

    return res.status(201).json({
      success: true,
      message: "Application submitted",
      application
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const getApplicantsForJob = async (req, res) => {
  try {
    const { jobId } = req.params;

    const applicants = await Application.find({ jobId })
      .populate("userId", "fname lname email profilePicturePath")
      .sort({ appliedAt: -1 }); // Latest first
;

    return res.json({ success: true, applicants });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
};



// Shortlist applicant

export const shortlistApplicant = async (req, res) => {
  try {
    const applicationId = req.params.id;
    const application = await Application.findById(applicationId).populate("userId");
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });

    application.status = "shortlisted";
    await application.save();

    // Create notification in DB
    let notification = await Notification.create({
      userId: application.userId._id,
      type: "shortlisted",
      message: "Your application has been shortlisted.",
      applicationId: application._id
    });

    // Populate for frontend
    notification = await Notification.findById(notification._id)
      .populate({
        path: "applicationId",
        populate: { path: "jobId", select: "jobTitle companyName" }
      });

    // Emit real-time notification
    const socketId = connectedUsers[application.userId._id.toString()];
    if (socketId) io.to(socketId).emit("notification", notification);

    // Send email
    if (application.userId.email) {
      await sendEmail(
        application.userId.email,
        `Your application for ${notification.applicationId.jobId.jobTitle}`,
        `<p>Hi ${application.userId.fname},</p>
         <p>Your application for <strong>${notification.applicationId.jobId.jobTitle}</strong> at <strong>${notification.applicationId.jobId.companyName}</strong> has been <strong>shortlisted</strong>.</p>
         <p>Check your dashboard for details.</p>`
      );
    }

    res.json({ success: true, message: "Applicant shortlisted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

export const rejectApplicant = async (req, res) => {
  try {
    const applicationId = req.params.id;
    const application = await Application.findById(applicationId).populate("userId");
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });

    application.status = "rejected";
    await application.save();

    // Create notification in DB
    let notification = await Notification.create({
      userId: application.userId._id,
      type: "rejected",
      message: "You have been rejected!",
      applicationId: application._id
    });

    // Populate for frontend
    notification = await Notification.findById(notification._id)
      .populate({
        path: "applicationId",
        populate: { path: "jobId", select: "jobTitle companyName" }
      });

    // Emit real-time notification
    const socketId = connectedUsers[application.userId._id.toString()];
    if (socketId) io.to(socketId).emit("notification", notification);

    // Send email
    if (application.userId.email) {
      await sendEmail(
        application.userId.email,
        `Update on your application for ${notification.applicationId.jobId.jobTitle}`,
        `<p>Hi ${application.userId.fname},</p>
         <p>We regret to inform you that your application for <strong>${notification.applicationId.jobId.jobTitle}</strong> at <strong>${notification.applicationId.jobId.companyName}</strong> has been <strong>rejected</strong>.</p>
         <p>Thank you for applying.</p>`
      );
    }

    res.json({ success: true, message: "Applicant rejected" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


// GET /api/applications/:applicantId
// GET /api/applications/:id
export const getApplicationById = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: "Application not found" });

    res.json({ success: true, application });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};





const PYTHON_API = 'http://127.0.0.1:8000/recommend';


export const getApplicantsWithScore = async (req, res) => {
  const jobId = req.params.jobId;

  try {
    // 1️⃣ Fetch all applicants for this job, populate user info
    const applicants = await Application.find({ jobId }).populate("userId");

    // 2️⃣ For each applicant, get AI match score
    const scoredApplicants = await Promise.all(
      applicants.map(async (app) => {
        let matchScore = 0;

        try {
          const response = await axios.get(`${PYTHON_API}/${app.userId._id}`, {
            params: { topN: 3, threshold: 0.6 }
          });

          const matches = response.data;
          const jobMatch = matches.find(m => m.id == jobId);
          matchScore = jobMatch ? jobMatch.matchScore : 0;

        } catch (err) {
          console.error("Error scoring candidate:", err.message);
        }

        return {
          applicationId: app._id,
          jobId: app.jobId,
          matchScore,
          appliedAt: app.createdAt || app.appliedAt, // include application date

          user: {
            id: app.userId._id,
            fname: app.userId.fname,
            lname: app.userId.lname,
            email: app.userId.email,
            profilePicturePath: app.userId.profilePicturePath
          }
        };
      })
    );

    res.json({ applicants: scoredApplicants });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching applicants with score" });
  }
};
