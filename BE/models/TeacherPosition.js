import mongoose from "mongoose";

const teacherPositionSchema = new mongoose.Schema(
  {
    name: String,
    code: {
      type: String,
      unique: true,
    },
    des: String,
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: "teacherpositions",
  }
);

const TeacherPosition = mongoose.model(
  "TeacherPosition",
  teacherPositionSchema
);

export default TeacherPosition;