import mongoose from "mongoose";

const employerSchema = new mongoose.Schema({
  companyName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }, // optional if using Google Auth later
  phoneNumber: { type: String, required: false },

  website: { type: String, default: "" },
  industry: { type: String, default: "" },
  location: { type: String, default: "" },
  companySize:{ type: String, default: "" },
  description: { type: String, default: "" }, // About the company
  contactName: { type: String, default: "" },   
  contactEmail: { type: String, default: "" },
  logoPath: { type: String, default: "" }, // Company logo
  role: { type: String, default: "employer" },

  socialLinks: {
    linkedin: { type: String, default: "" },
    facebook: { type: String, default: "" },
    twitter: { type: String, default: "" },
  },

  isEmailVerified: { type: Boolean, default: false },
  googleId: { type: String, sparse: true, unique: true },
  googleProfilePicture: { type: String, default: "" },

  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Employer", employerSchema);
