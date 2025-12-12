import Job from "../models/Job.js";
// POST NEW JOB
export const createJob = async (req, res) => {
  try {
    const {
  jobTitle,
  companyName,
  jobLocation,
  jobType,
  experienceLevel,
  jobCategory,
  jobDescription,
  applicationDeadline,
 
} = req.body;
    const tags = JSON.parse(req.body.tags || "[]"); // <-- added

   const responsibilities = JSON.parse(req.body.responsibilities || "[]");
    const qualifications = JSON.parse(req.body.qualifications || "[]");

 let companyProfilePicPath = null;
    if (req.file) {
      companyProfilePicPath = `${req.protocol}://${req.get("host")}/uploads/profilePictures/${req.file.filename}`;
    }

   const newJob = await Job.create({
  jobTitle,
  companyName,
  jobLocation,
  jobType,
  experienceLevel,
  jobCategory,
  jobDescription,
  applicationDeadline,
  responsibilities: responsibilities.map(r => r.text),
  qualifications: qualifications.map(q => q.text),
  tags,
  companyProfilePicPath,
  employerId: req.user._id, 



});
    res.json({ success: true, job: newJob });
  } catch (err) {
    console.error("Create job error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// GET ALL JOBS
export const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


// GET SINGLE JOB BY ID
export const getJobDetails = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(job);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


export const getJobsByEmployer = async (req, res) => {
  try {
    const jobs = await Job.find({ employerId: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};


