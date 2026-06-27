import Teacher from "../models/Teacher.js";
import User from "../models/User.js";
import "../models/TeacherPosition.js";

const generateTeacherCode = () => {
  return String(Math.floor(Math.random() * 10000000000)).padStart(10, "0");
};

const generateUniqueTeacherCode = async () => {
  let code;
  let existingTeacher;

  do {
    code = generateTeacherCode();
    existingTeacher = await Teacher.findOne({ code });
  } while (existingTeacher);

  return code;
};

export const getTeachers = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const totalItems = await Teacher.countDocuments();

    const teachers = await Teacher.find()
      .populate("userId", "name email phoneNumber address identity dob role")
      .populate("teacherPositionsId", "name code des isActive")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const formattedTeachers = teachers.map((teacher) => {
      return {
        _id: teacher._id,
        code: teacher.code,
        isActive: teacher.isActive,
        startDate: teacher.startDate,
        endDate: teacher.endDate,

        name: teacher.userId?.name || "N/A",
        email: teacher.userId?.email || "N/A",
        phoneNumber: teacher.userId?.phoneNumber || "N/A",
        address: teacher.userId?.address || "N/A",
        identity: teacher.userId?.identity || "N/A",
        dob: teacher.userId?.dob || null,

        teacherPositions: teacher.teacherPositionsId || [],
        degrees: teacher.degrees || [],
      };
    });

    res.status(200).json({
      message: "Get teachers successfully",
      data: formattedTeachers,
      pagination: {
        totalItems,
        totalPages: Math.ceil(totalItems / limit),
        currentPage: page,
        pageSize: limit,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const createTeacher = async (req, res) => {
  try {
    const {
      name,
      email,
      phoneNumber,
      address,
      identity,
      dob,
      isActive,
      startDate,
      endDate,
      teacherPositionsId,
      degrees,
    } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    const newUser = await User.create({
      name,
      email,
      phoneNumber,
      address,
      identity,
      dob,
      role: "TEACHER",
      isDeleted: false,
    });

    const teacherCode = await generateUniqueTeacherCode();

    const newTeacher = await Teacher.create({
      userId: newUser._id,
      code: teacherCode,
      isActive: isActive ?? true,
      isDeleted: false,
      startDate,
      endDate,
      teacherPositionsId: teacherPositionsId || [],
      degrees: degrees || [],
    });

    const createdTeacher = await Teacher.findById(newTeacher._id)
      .populate("userId", "name email phoneNumber address identity dob role")
      .populate("teacherPositionsId", "name code des isActive");

    res.status(201).json({
      message: "Create teacher successfully",
      data: createdTeacher,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};