import mongoose from "mongoose";

const jobSchema = new mongoose.Schema({
  jobTitle: String,
  companyName: String,
  jobLocation: String,
  jobType: String,
  experienceLevel: String,
  jobCategory: String,
  jobDescription: String,
  applicationDeadline: String,

  responsibilities: [String],
  qualifications: [String],
  tags: [String],
  companyProfilePicPath: { type: String, default: "" },
  status:{type:String ,default:"Active"},
    employerId: { type: mongoose.Schema.Types.ObjectId, ref: "Employer", required: true },

 
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Job", jobSchema);
