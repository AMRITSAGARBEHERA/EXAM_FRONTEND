
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE = process.env.REACT_APP_API || "http://localhost:4000";

export const fetchExamById = createAsyncThunk(
  "exam/fetchExamById",
  async ({ id, mode, desiredCount }, { rejectWithValue }) => {
    try {
      if (!mode) return rejectWithValue("Mode is required");

      if (mode === "EXAM" && (!desiredCount || desiredCount <= 0)) {
        return rejectWithValue("Please enter number of questions");
      }

      const token = localStorage.getItem("token");
      const hasPremium = localStorage.getItem("hasPremiumAccess") === "true";

      // ❗ Block Exam Mode if not premium
      if (mode === "EXAM" && !hasPremium) {
        return rejectWithValue("Premium access required for full exam");
      }

      // Build URL with params
      let url = `${API_BASE}/api/exams/start/${id}?mode=${mode}`;
      if (desiredCount) url += `&desiredCount=${desiredCount}`;

      // API call
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.data?.success) {
        return rejectWithValue(res.data?.message || "Failed to load exam");
      }

      const examData = res.data.exam;

      // Backend already returns correct filtered questions
      let questions = examData.questions || [];

      return {
        ...examData,
        questions,
        mode,
        accessType: examData.accessType || (mode === "EXAM" ? "FULL" : "DEMO"),
      };
    } catch (error) {
      console.error("❌ Fetch Exam Error:", error);
      return rejectWithValue(
        error.response?.data?.message || "Error loading exam"
      );
    }
  }
);







// ================== SUBMIT EXAM ==================
export const submitExam = createAsyncThunk(
  "exam/submitExam",
  async ({ examId, answers, mode, startTime, endTime }, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `${API_BASE}/api/exams/submit/${examId}`,
        {
          answers,
          mode,
          startTime,
          endTime,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (res.data?.success) {
        // ✅ Store result (backend already calculates score, accuracy, etc.)
        return res.data.result;
      } else {
        return rejectWithValue(res.data?.message || "Failed to submit exam");
      }
    } catch (error) {
      console.error("❌ Submit Exam Error:", error);
      return rejectWithValue(
        error.response?.data?.message || "Error submitting exam"
      );
    }
  }
);
export const fetchExamResult = createAsyncThunk(
  "exam/fetchExamResult",
  async (examId, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${API_BASE}/api/exams/result/${examId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return res.data.result;
    } catch (error) {
      return rejectWithValue(error.response?.data?.message);
    }
  }
);



// ================== FETCH PERFORMANCE HISTORY ==================
export const fetchPerformanceHistory = createAsyncThunk(
  "exam/fetchPerformanceHistory",
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${API_BASE}/api/performance/history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return res.data?.history || [];
    } catch (err) {
      console.error("❌ Performance Fetch Error:", err);
      return rejectWithValue("Failed to load performance history");
    }
  }
);

// ================== SLICE ==================
const examSlice = createSlice({
  name: "exam",
  initialState: {
    exam: null,
    loading: false,
    error: null,
    result: null,
    history: [],
  },
  reducers: {
    resetExam: (state) => {
      state.exam = null;
      state.loading = false;
      state.error = null;
      state.result = null;
    },
    resetResult: (state) => {
      state.result = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // ============ Fetch Exam ============
      .addCase(fetchExamById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExamById.fulfilled, (state, action) => {
        state.loading = false;
        state.exam = action.payload;
      })
      .addCase(fetchExamById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // ============ Submit Exam ============
      .addCase(submitExam.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitExam.fulfilled, (state, action) => {
        state.loading = false;
        state.result = action.payload;
      })
      .addCase(submitExam.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // ============ Fetch Exam Result ============
      .addCase(fetchExamResult.pending, (state) => {
  state.loading = true;
})
.addCase(fetchExamResult.fulfilled, (state, action) => {
  state.loading = false;
  state.result = action.payload;  // <--- Save result from server
})
.addCase(fetchExamResult.rejected, (state, action) => {
  state.loading = false;
  state.error = action.payload;
})


      // ============ Performance History ============
      .addCase(fetchPerformanceHistory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchPerformanceHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.history = action.payload;
      })
      .addCase(fetchPerformanceHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { resetExam, resetResult } = examSlice.actions;
export default examSlice.reducer;
