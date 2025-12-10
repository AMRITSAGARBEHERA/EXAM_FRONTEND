import { createAsyncThunk } from "@reduxjs/toolkit";
import API from "../../services/api";

// ✅ Fetch dashboard data (user + exams)
// ✅ Fetch dashboard data (user + exams + recent attempts)
export const fetchDashboardData = createAsyncThunk(
  "dashboard/fetchData",
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.get("/api/dashboard"); // NEW unified endpoint
      return res.data; // contains { user, exams, recentAttempts }
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to load dashboard data"
      );
    }
  }
);

// Fetch user profile
export const fetchUserProfile = createAsyncThunk(
  "dashboard/fetchUserProfile",
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.get("/api/auth/me");
      return res.data.user || res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch user data");
    }
  }
);

// Fetch all exams
export const fetchExams = createAsyncThunk(
  "dashboard/fetchExams",
  async (_, { rejectWithValue }) => {
    try {
      const res = await API.get("/api/exams");
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to fetch exams");
    }
  }
);

// Create a new exam (Admin)
export const createExam = createAsyncThunk(
  "dashboard/createExam",
  async (examData, { rejectWithValue }) => {
    try {
      const res = await API.post("/api/exams/create", examData);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || "Failed to create exam");
    }
  }
);
// ✅ UPDATE Exam (Admin)
export const updateExam = createAsyncThunk(
  "dashboard/updateExam",
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const res = await API.put(`/api/exams/${id}`, data);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to update exam"
      );
    }
  }
);
// ✅ DELETE Exam (Admin)

export const deleteExam = createAsyncThunk(
  "dashboard/deleteExam",
  async (examId, { rejectWithValue }) => {
    try {
      const res = await API.delete(`/api/exams/${examId}`);
      return res.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to delete exam"
      );
    }
  }
);
// =============================
// SAVE DEMO/FULL QUESTIONS
// =============================
export const updateExamQuestions = createAsyncThunk(
  "dashboard/updateExamQuestions",
  async ({ examId, demoQuestions, fullQuestions }, { rejectWithValue }) => {
    try {
      const res = await API.put(
        `/api/exams/${examId}/questions`,
        { demoQuestions, fullQuestions }
      );

      return res.data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || "Error updating questions"
      );
    }
  }
);

