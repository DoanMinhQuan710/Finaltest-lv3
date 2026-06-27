import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import teacherPositionRoute from "./routes/teacherPosition.route.js";
import teacherRoute from "./routes/teacher.route.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.send("Backend server is running");
});

app.use("/teacher-positions", teacherPositionRoute);
app.use("/teachers", teacherRoute);

const PORT = process.env.PORT || 8081;
const MONGO_URI = process.env.MONGO_URI;

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("Connected to MongoDB Atlas");

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB connection error:", error.message);
  });