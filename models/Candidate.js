import mongoose from "mongoose";

const extractedCandidateSchema = new mongoose.Schema({
  candidateId: { type: String, required: true, unique: true },
  name: { type: String, default: "Unknown" },
  email: { type: String, default: "" },
  phone: { type: String, default: "" },
  skills: { type: [String], default: [] },
  raw_text: { type: String, default: "" },
  cvPath: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("ExtractedCandidate", extractedCandidateSchema);
