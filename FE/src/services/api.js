import axios from "axios";

const API_URL = "http://localhost:8081";

export const getTeachers = async (page = 1, limit = 10) => {
  const res = await axios.get(`${API_URL}/teachers?page=${page}&limit=${limit}`);
  return res.data;
};

export const createTeacher = async (data) => {
  const res = await axios.post(`${API_URL}/teachers`, data);
  return res.data;
};

export const getTeacherPositions = async () => {
  const res = await axios.get(`${API_URL}/teacher-positions`);
  return res.data;
};

export const createTeacherPosition = async (data) => {
  const res = await axios.post(`${API_URL}/teacher-positions`, data);
  return res.data;
};