// // src/features/auth/authThunks.js
// import { createAsyncThunk } from "@reduxjs/toolkit";

// const API_URL = "http://localhost:4000/api/auth";

// // ========== REGISTER ==========
// export const registerUser = createAsyncThunk(
//   "auth/registerUser",
//   async (formData, { rejectWithValue }) => {
//     try {
//       const res = await fetch(`${API_URL}/register`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(formData),
//       });

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.message || "Registration failed");

//       return data.user;
//     } catch (err) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// // ========== LOGIN ==========
// export const loginUser = createAsyncThunk(
//   "auth/loginUser",
//   async (formData, { rejectWithValue }) => {
//     try {
//       const res = await fetch(`${API_URL}/login`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(formData),
//       });

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.message || "Invalid credentials");

//       localStorage.setItem("token", data.token);
//       localStorage.setItem("user", JSON.stringify(data.user));

//       return { user: data.user, token: data.token, message: "Login successful!" };
//     } catch (err) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// // ========== FORGOT PASSWORD ==========
// export const forgotPassword = createAsyncThunk(
//   "auth/forgotPassword",
//   async (email, { rejectWithValue }) => {
//     try {
//       const res = await fetch(`${API_URL}/forgot-password`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email }),
//       });

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.message || "Failed to send reset link");

//       return data.message;
//     } catch (err) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// // ========== RESET PASSWORD ==========
// export const resetPassword = createAsyncThunk(
//   "auth/resetPassword",
//   async ({ token, newPassword }, { rejectWithValue }) => {
//     try {
//       const res = await fetch(`${API_URL}/reset-password/${token}`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ newPassword }),
//       });

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.message || "Failed to reset password");

//       return data.message;
//     } catch (err) {
//       return rejectWithValue(err.message);
//     }
//   }
// );

// // ========== LOGOUT ==========
// export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
//   localStorage.removeItem("token");
//   localStorage.removeItem("user");
//   return true;
// });

// src/features/auth/authThunks.js
import { createAsyncThunk } from "@reduxjs/toolkit";

const API_URL = "http://localhost:4000/api/auth";

// Helper to store minimal user info
const storeUser = (user, token) => {
  const safeUser = {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    subscriptionType: user.subscriptionType || "free",
  };
  localStorage.setItem("user", JSON.stringify(safeUser));
  localStorage.setItem("token", token);
  return safeUser;
};

// ========== REGISTER ==========
export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_URL}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Registration failed");

      // Automatically log in user after registration
      const token = data.token || ""; // Backend should return token
      const user = storeUser(data.user, token);

      return { user, token, message: "Registration successful!" };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ========== LOGIN ==========
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (formData, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Invalid credentials");

      const user = storeUser(data.user, data.token);
      return { user, token: data.token, message: "Login successful!" };
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ========== FORGOT PASSWORD ==========
export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send reset link");

      return data.message;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ========== RESET PASSWORD ==========
export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ token, newPassword }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_URL}/reset-password/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newPassword }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to reset password");

      return data.message;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

// ========== LOGOUT ==========
export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  return true;
});
