import userSchema  from '../models/User.js';
import crypto from "crypto";
import { sendToPython } from "../services/pythonService.js"; // <--- ADD THIS
import candidateModel from '../models/Candidate.js';
export const getUserDetails = async (req, res) => {
  try {
    // If no param -> return logged-in user
    const userId = req.params.id || req.user._id;

    const user = await userSchema.findById(userId).select("-password");

    if (!user) 
      return res.status(404).json({ success: false, message: "User not found" });

    res.status(200).json({ success: true, user }); 

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};


export const updateUser = async (req, res) => {
  try {
    const userId = req.user._id; // Logged-in user's ID

    console.log("Received body:", req.body);
    console.log("Received files:", req.files);

    // ---------------- Basic User Updates ----------------
    const updates = {
      fname: req.body.fname || undefined,
      lname: req.body.lname || undefined,
      phoneNumber: req.body.phoneNumber || undefined,
      dateOfBirth: req.body.dateOfBirth || undefined,
      summary: req.body.summary || undefined,
      role: req.body.role || undefined,
      location: req.body.location || undefined,
      email: req.body.email || undefined,
      title: req.body.title || undefined,
    };

    // ---------------- Profile Picture ----------------
    if (req.files?.profilePicturePath) {
      updates.profilePicturePath = `${req.protocol}://${req.get("host")}/uploads/profilePictures/${req.files.profilePicturePath[0].filename}`;
    }

    // ---------------- CV Path ----------------
    if (req.files?.cv) {
      updates.cvPath = `${req.protocol}://${req.get("host")}/uploads/cv/${req.files.cv[0].filename}`;
    }

    // ---------------- Portfolio ----------------
    let existingPortfolio = req.body.portfolio ? JSON.parse(req.body.portfolio) : [];
    const portfolioMeta = req.body.portfolioMeta ? JSON.parse(req.body.portfolioMeta) : [];
    let newFilesPortfolio = [];
    if (req.files?.portfolioFiles) {
      newFilesPortfolio = req.files.portfolioFiles.map((file, index) => ({
        id: crypto.randomUUID(),
        title: portfolioMeta[index]?.title || file.originalname.split('.')[0],
        portfolioLink: portfolioMeta[index]?.portfolioLink || '',
        image: `${req.protocol}://${req.get("host")}/uploads/portfolio/${file.filename}`,
      }));
    }
    updates.portfolio = [...existingPortfolio, ...newFilesPortfolio];

    // ---------------- Other Structured Fields ----------------
    if (req.body.skills) updates.skills = JSON.parse(req.body.skills);
    if (req.body.certifications) updates.certifications = JSON.parse(req.body.certifications);
    if (req.body.links) updates.links = JSON.parse(req.body.links);
    if (req.body.education) updates.education = JSON.parse(req.body.education);
    if (req.body.experiences) updates.experiences = JSON.parse(req.body.experiences);

    // ---------------- Update userSchema ----------------
    const updatedUser = await userSchema.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true }
    ).select("-password");

    // ---------------- Send CV to Python and Save to ExtractedCandidate ----------------
    if (req.files?.cv) {
      const cvLocalPath = req.files.cv[0].path;
      const cvUrl = updates.cvPath; // already saved in userSchema

      await sendToPython({ cvFilePath: cvLocalPath, candidateId: userId })
        .then(async (aiResult) => {
          console.log("AI RESULT:", aiResult);

          if (aiResult?.data) {
            const extracted = aiResult.data;

            const extractedCandidateData = {
              candidateId: userId,
              name: extracted.name || updatedUser.fname + " " + updatedUser.lname,
              email: extracted.email || updatedUser.email,
              phone: extracted.phone || updatedUser.phoneNumber,
              skills: extracted.skills ? extracted.skills.split(", ") : [],
              raw_text: extracted.raw_text || "",
              cvPath: cvUrl // keep CV path from userSchema
            };

            await candidateModel.findOneAndUpdate(
              { candidateId: userId },
              { $set: extractedCandidateData },
              { upsert: true, new: true, setDefaultsOnInsert: true }
            );
          }
        })
        .catch((err) => console.error("Python AI error:", err));
    }

    res.json({
      success: true,
      message: "Profile updated successfully",
      user: updatedUser, // Normal user info
    });

  } catch (err) {
    console.error("Update error:", err);
    res.status(500).json({ success: false, error: "Server error" });
  }
};
