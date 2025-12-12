import multer from "multer";
import fs from "fs";
import path from "path";

// Ensure folders exist
const folders = ["uploads/profilePictures", "uploads/cv", "uploads/portfolio"];
folders.forEach((folder) => {
  if (!fs.existsSync(folder)) fs.mkdirSync(folder, { recursive: true });
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
     if (file.fieldname === "companyProfilePicPath") cb(null, "uploads/profilePictures");

    else if (file.fieldname === "profilePicturePath") cb(null, "uploads/profilePictures");
    else if (file.fieldname === "cv") cb(null, "uploads/cv");
    else if (file.fieldname === "portfolioFiles") cb(null, "uploads/portfolio");
    else cb(new Error("Invalid fieldname"));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname.replace(/\s/g, ""));
  },
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
 if (file.fieldname === "companyProfilePicPath" && [".png", ".jpg", ".jpeg"].includes(ext)) cb(null, true);

 else if (file.fieldname === "profilePicturePath" && [".png", ".jpg", ".jpeg"].includes(ext)) cb(null, true);
  else if (file.fieldname === "cv" && [".pdf", ".doc", ".docx"].includes(ext)) cb(null, true);
  else if (file.fieldname === "portfolioFiles" && [".pdf", ".jpg", ".jpeg", ".png"].includes(ext)) cb(null, true);
  else cb(new Error("Invalid file type"), false);
};

export default multer({ storage, fileFilter });
