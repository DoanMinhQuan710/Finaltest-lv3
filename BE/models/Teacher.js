import mongoose from "mongoose";

const degreeSchema = new mongoose.Schema(
  {
    type: String,
    school: String,
    major: String,
    year: Number,
    isGraduated: Boolean,
  },
  {
    _id: false,
  }
);

const teacherSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    code: {
      type: String,
      unique: true,
    },
    startDate: Date,
    endDate: Date,

    // Lưu ý: data mẫu đang dùng teacherPositionsId
    teacherPositionsId: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "TeacherPosition",
      },
    ],

    degrees: [degreeSchema],
  },
  {
    timestamps: true,
    collection: "teachers",
  }
);

const Teacher = mongoose.model("Teacher", teacherSchema);

export default Teacher;