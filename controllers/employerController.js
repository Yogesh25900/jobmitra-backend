import Employer from "../models/Employer.js";
import Job from "../models/Job.js";
import Application from "../models/Application.js";

// ---------------- Create Employer ----------------
export const createEmployer = async (req, res) => {
  try {
    const { companyName, email, password, phoneNumber, website, industry, location, description, socialLinks } = req.body;

    const existingEmployer = await Employer.findOne({ email });
    if (existingEmployer) return res.status(400).json({ success: false, message: "Email already exists" });

    const newEmployer = new Employer({
      companyName,
      email,
      password, // in production, hash this!
      phoneNumber,
      website,
      industry,
      location,
      description,
    socialLinks: socialLinks || {}, // <-- fixed
    });

    // Handle company logo upload
    if (req.file) {
      newEmployer.logoPath = `${req.protocol}://${req.get("host")}/uploads/profilePictures/${req.file.filename}`;
    }

    await newEmployer.save();

    res.status(201).json({ success: true, message: "Employer created successfully", employer: newEmployer });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ---------------- Get Employer by ID ----------------
export const getEmployerById = async (req, res) => {
  try {
    const employerId = req.params.id;

    const employer = await Employer.findById(employerId);
    if (!employer) return res.status(404).json({ success: false, message: "Employer not found" });

    res.status(200).json({ success: true, employer });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ---------------- Update Employer ----------------
// import Employer from "../models/Employer.js";

export const updateEmployer = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      companyName,
      website,
      description,
      industry,
      companySize,
      contactName,
      contactEmail,
      socialLinks
    } = req.body;

    const employer = await Employer.findById(id);
    if (!employer) {
      return res.status(404).json({ success: false, message: "Employer not found" });
    }

    // Update fields
    employer.companyName = companyName ?? employer.companyName;
    employer.website = website ?? employer.website;
    employer.description = description ?? employer.description;
    employer.industry = industry ?? employer.industry;
    employer.companySize = companySize ?? employer.companySize;
    employer.contactName = contactName ?? employer.contactName;
    employer.contactEmail = contactEmail ?? employer.contactEmail;
    employer.socialLinks = socialLinks ? JSON.parse(socialLinks) : employer.socialLinks;

    if (req.file) {
      employer.logoPath = `${req.protocol}://${req.get("host")}/uploads/profilePictures/${req.file.filename}`;
    }

    await employer.save();

    res.status(200).json({
      success: true,
      message: "Employer updated successfully",
      employer,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};




export const getEmployerStats = async (req, res) => {
  const { employerId } = req.params;

  try {
    const now = new Date();

    // Start of this week (7 days ago)
    const startOfThisWeek = new Date();
    startOfThisWeek.setDate(now.getDate() - 7);

    // Start of last week (14 days ago)
    const startOfLastWeek = new Date();
    startOfLastWeek.setDate(now.getDate() - 14);

    // Fetch jobs for this employer
    const jobs = await Job.find({ employerId }).select("_id status createdAt");
    const jobIds = jobs.map(job => job._id);

    // --- Active Jobs ---
    const activeJobsThisWeek = jobs.filter(
      job => job.status === "Active" && job.createdAt >= startOfThisWeek
    ).length;

    const activeJobsLastWeek = jobs.filter(
      job => job.status === "Active" && job.createdAt >= startOfLastWeek && job.createdAt < startOfThisWeek
    ).length;

    const changeActiveJobs = activeJobsLastWeek === 0 
      ? 100 
      : ((activeJobsThisWeek - activeJobsLastWeek) / activeJobsLastWeek) * 100;
    const positiveActiveJobs = changeActiveJobs >= 0;

    // --- Applicants ---
    const applicantsThisWeek = await Application.countDocuments({
      jobId: { $in: jobIds },
      appliedAt: { $gte: startOfThisWeek }
    });

    const applicantsLastWeek = await Application.countDocuments({
      jobId: { $in: jobIds },
      appliedAt: { $gte: startOfLastWeek, $lt: startOfThisWeek }
    });

    const changeApplicants = applicantsLastWeek === 0 
      ? 100 
      : ((applicantsThisWeek - applicantsLastWeek) / applicantsLastWeek) * 100;
    const positiveApplicants = changeApplicants >= 0;

    // --- Job Views ---
    // Using applicants as proxy for views (replace with JobView if exists)
    const viewsThisWeek = applicantsThisWeek;
    const viewsLastWeek = applicantsLastWeek;
    const changeViews = viewsLastWeek === 0 
      ? 100 
      : ((viewsThisWeek - viewsLastWeek) / viewsLastWeek) * 100;
    const positiveViews = changeViews >= 0;

    // --- Construct stats array ---
    const stats = [
      {
        label: "Total Active Jobs",
        value: activeJobsThisWeek,
        change: `${changeActiveJobs.toFixed(1)}% this week`,
        positive: positiveActiveJobs
      },
      {
        label: "Total Applicants",
        value: applicantsThisWeek,
        change: `${changeApplicants.toFixed(1)}% this week`,
        positive: positiveApplicants
      },
      {
        label: "Job Views This Week",
        value: viewsThisWeek,
        change: `${changeViews.toFixed(1)}% from last week`,
        positive: positiveViews
      }
    ];

    res.json(stats);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
};
