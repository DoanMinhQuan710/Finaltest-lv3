import TeacherPosition from "../models/TeacherPosition.js";

export const getTeacherPositions = async (req, res) => {
  try {
    const teacherPositions = await TeacherPosition.find();

    res.status(200).json({
      message: "Get teacher positions successfully",
      data: teacherPositions,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

export const createTeacherPosition = async (req, res) => {
  try {
    const { name, code, des, isActive } = req.body;

    if (!name || !code) {
      return res.status(400).json({
        message: "Name and code are required",
      });
    }

    const existingPosition = await TeacherPosition.findOne({ code });

    if (existingPosition) {
      return res.status(400).json({
        message: "Teacher position code already exists",
      });
    }

    const newTeacherPosition = await TeacherPosition.create({
      name,
      code,
      des,
      isActive: isActive ?? true,
      isDeleted: false,
    });

    res.status(201).json({
      message: "Create teacher position successfully",
      data: newTeacherPosition,
    });
  } catch (error) {
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};