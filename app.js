import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./database/db.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import jobRoutes from "./routes/jobRoutes.js";
import applicationRoutes from "./routes/applicationRoutes.js";
import employerRoutes from "./routes/employerRoutes.js";
import recommendRoute from "./routes/recommend.js";
import cvRoutes from "./routes/cvRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api", userRoutes);
app.use("/api", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api", employerRoutes);
app.use("/recommend", recommendRoute);
app.use("/api", cvRoutes);
app.use("/api/notifications", notificationRoutes);

export default app;
