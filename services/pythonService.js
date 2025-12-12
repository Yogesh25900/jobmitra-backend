import axios from "axios";
import FormData from "form-data";
import fs from "fs";
import dotenv from "dotenv";
dotenv.config();

const PYTHON_API = process.env.PYTHON_API;





export const sendToPython = async ({ cvFilePath, candidateId }) => {
  try {
    const form = new FormData();

    // Read file as Buffer
    const fileBuffer = fs.readFileSync(cvFilePath);
    form.append("file", fileBuffer, {
      filename: "cv.pdf",  // You can use original name if you want
      contentType: "application/pdf",
    });

    // Append candidateId as string
    form.append("candidateId", String(candidateId));

    const response = await axios.post(`${PYTHON_API}/process_cv`, form, {
      headers: {
        ...form.getHeaders(),  // important!
      },
      maxBodyLength: Infinity,
    });

    return response.data;
  } catch (err) {
    console.error("Python API error:", err.message);
    return null;
  }
};


export const recommendJobs = async (candidateId) => {
  try {
    const response = await axios.get(`${PYTHON_API}/recommend/${candidateId}`);
    return response.data;
  } catch (err) {
    console.error("Python recommend error:", err.message);
    return [];
  }
};
