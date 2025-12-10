import { createSlice } from "@reduxjs/toolkit";
import { fetchDashboardData,fetchUserProfile, fetchExams,updateExamQuestions, createExam,deleteExam ,updateExam  } from "./dashboardThunks";

const initialState = {
  user: null,
  exams: [],
  recentAttempts: [],
  loading: false,
  error: null,
   message: null
};

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    clearMessage: (state) => {
      state.message = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDashboardData.fulfilled, (state, action) => {
  state.loading = false;
  state.user = action.payload.user;
  state.exams = action.payload.exams;
  state.recentAttempts = action.payload.recentAttempts || [];
})

      .addCase(fetchDashboardData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Failed to load dashboard data.";
      })
       // Fetch User Profile
      .addCase(fetchUserProfile.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // =============================
      // UPDATE QUESTIONS
      // =============================
      .addCase(updateExamQuestions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateExamQuestions.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updateExamQuestions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Fetch Exams
      .addCase(fetchExams.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchExams.fulfilled, (state, action) => {
        state.loading = false;
        state.exams = action.payload.exams || [];
      })
      .addCase(fetchExams.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // Create Exam
      .addCase(createExam.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createExam.fulfilled, (state, action) => {
        state.loading = false;
        state.message = "Exam created successfully!";
        state.exams.push(action.payload.exam);
      })
      .addCase(createExam.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })


       // ✅ Update Exam
    .addCase(updateExam.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(updateExam.fulfilled, (state, action) => {
      state.loading = false;
      state.message = action.payload.message;

      const updatedExam = action.payload.exam;
      state.exams = state.exams.map((exam) =>
        exam._id === updatedExam._id ? updatedExam : exam
      );
    })
    .addCase(updateExam.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    })
      // Delete Exam
       .addCase(deleteExam.pending, (state) => {
      state.loading = true;
      state.error = null;
    })
    .addCase(deleteExam.fulfilled, (state, action) => {
      state.loading = false;
      state.message = action.payload.message;
      // remove deleted exam from local state
      state.exams = state.exams.filter(
        (exam) => exam._id !== action.meta.arg
      );
    })
    .addCase(deleteExam.rejected, (state, action) => {
      state.loading = false;
      state.error = action.payload;
    });
      
  },
});

export const { clearMessage } = dashboardSlice.actions;
export default dashboardSlice.reducer;
