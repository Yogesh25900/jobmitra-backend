import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  fname: { type: String, required: false },
  lname: { type: String, required: false },

  email: { type: String, required: true, unique: true },
  dateOfBirth: { type: String, required: false },

  isEmailVerified: { type: Boolean, default: false },

  password: { type: String, required: false }, //optional for google auth users
  phoneNumber: { type: String, required: false },

 role: {
    type: String,
    enum: ["candidate", "employer"],
    default: "candidate"
  },
  profilePicturePath: { type: String, default: "" },
  cvPath: { type: String, default: "" },
  googleId:{type:String ,sparse:true,unique:true},
  googleProfilePicture: { type: String, default: "" },
  isEmployer: { type: Boolean, default: false }, // true for employers


  location: { type: String, default: "" },
  title: { type: String, default: "" }, // e.g., Senior Full-Stack Developer
  summary: { type: String, default: "" },
  experiences: [
  {
    title: String,
    company: String,
    period: String,
    location: String,
    description: String,
    isCurrent: { type: Boolean, default: false }
  }
],

education: [
  {
    degree: String,
    institution: String,
    period: String
  }
],
skills: [String], // array of skill names

certifications: [
  {
    name: String,
    issuer: String
  }
],
  portfolio: [
    {
      id: String,
      title: String,
      portfolioLink: String, // <- NEW
      image: String
    }
  ],
links: {
  linkedin: { type: String, default: "" },
  github: { type: String, default: "" },
  portfolio: { type: String, default: "" }
},










  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("User", userSchema);
