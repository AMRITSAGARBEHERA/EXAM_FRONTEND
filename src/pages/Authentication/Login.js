// import React, { useEffect, useState } from "react";
// import { Form, Button, Container, Row, Col } from "react-bootstrap";
// import { useDispatch, useSelector } from "react-redux";
// import {
//   loginUser,
//   registerUser,
//   forgotPassword,
//   resetPassword,
// } from "../../features/auth/authThunks";
// import { useNavigate, useParams } from "react-router-dom";
// import { toast } from "react-toastify";
// import "./Login.css";

// const Login = () => {
//   const [form, setForm] = useState({ name: "", email: "", password: "" });
//   const [isSignup, setIsSignup] = useState(false);
//   const [resetEmail, setResetEmail] = useState("");
//   const [showForgot, setShowForgot] = useState(false);
//   const [newPassword, setNewPassword] = useState("");
//   const [confirmPassword, setConfirmPassword] = useState("");
//   const [showReset, setShowReset] = useState(false);

//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const { token } = useParams();

//   const { user, loading, error, message } = useSelector((state) => state.auth);

//   // Auto-detect if token in URL (for reset-password)
//   useEffect(() => {
//     if (token) {
//       setShowReset(true);
//       setShowForgot(false);
//     }
//   }, [token]);

//   // Redirect user after login
//   useEffect(() => {
//     if (user?.role) {
//       localStorage.setItem("user", JSON.stringify(user));

//       setTimeout(() => {
//         if (user.role.toLowerCase() === "admin")
//           navigate("/admin/dashboard");
//         else navigate("/candidate/dashboard");
//       }, 2000);
//     }
//   }, [user, navigate]);

//   // Handle login/signup
//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (isSignup) {
//       try {
//         const resultAction = await dispatch(registerUser(form)).unwrap();
//         toast.success("Registration successful! Logging you in...");
//         await dispatch(
//           loginUser({ email: form.email, password: form.password })
//         ).unwrap();
//       } catch (err) {
//         toast.error(err || "Registration failed");
//       }
//     } else {
//       dispatch(loginUser({ email: form.email, password: form.password }))
//         .unwrap()
//         .then(() => toast.success("Login successful!"))
//         .catch((err) => toast.error(err || "Login failed"));
//     }
//   };

//   // Handle forgot password
//   const handleForgotPassword = (e) => {
//     e.preventDefault();
//     dispatch(forgotPassword(resetEmail))
//       .unwrap()
//       .then(() =>
//         toast.success("Password reset link sent to your email address")
//       )
//       .catch((err) => toast.error(err || "Failed to send reset email"));
//   };

//   // Handle reset password
//   const handleResetPassword = (e) => {
//     e.preventDefault();

//     if (newPassword !== confirmPassword) {
//       toast.error("Passwords do not match!");
//       return;
//     }

//     dispatch(resetPassword({ token, newPassword }))
//       .unwrap()
//       .then(() => {
//         toast.success("Password reset successful! Redirecting to login...");
//         setTimeout(() => navigate("/login"), 2500);
//       })
//       .catch((err) => toast.error(err || "Reset failed"));
//   };

//   return (
//     <Container className="login-container">
//       <Row className="justify-content-md-center">
//         <Col md={5} className="login-box">
//           {/* RESET PASSWORD */}
//           {showReset ? (
//             <>
//               <h3 className="login-title">Reset Password</h3>

//               <Form onSubmit={handleResetPassword}>
//                 <Form.Group className="mb-3">
//                   <Form.Label>New Password</Form.Label>
//                   <Form.Control
//                     type="password"
//                     placeholder="Enter new password"
//                     value={newPassword}
//                     onChange={(e) => setNewPassword(e.target.value)}
//                     required
//                   />
//                 </Form.Group>

//                 <Form.Group className="mb-3">
//                   <Form.Label>Confirm New Password</Form.Label>
//                   <Form.Control
//                     type="password"
//                     placeholder="Confirm new password"
//                     value={confirmPassword}
//                     onChange={(e) => setConfirmPassword(e.target.value)}
//                     required
//                   />
//                 </Form.Group>

//                 <Button type="submit" className="w-100" disabled={loading}>
//                   {loading ? "Resetting..." : "Reset Password"}
//                 </Button>
//               </Form>
//             </>
//           ) : !showForgot ? (
//             <>
//               {/* LOGIN / SIGNUP */}
//               <h3 className="login-title">{isSignup ? "Sign Up" : "Login"}</h3>

//               <Form onSubmit={handleSubmit}>
//                 {isSignup && (
//                   <Form.Group className="mb-3">
//                     <Form.Label>Full Name</Form.Label>
//                     <Form.Control
//                       type="text"
//                       name="name"
//                       onChange={(e) =>
//                         setForm({ ...form, name: e.target.value })
//                       }
//                       required
//                     />
//                   </Form.Group>
//                 )}

//                 <Form.Group className="mb-3">
//                   <Form.Label>Email</Form.Label>
//                   <Form.Control
//                     type="email"
//                     name="email"
//                     onChange={(e) =>
//                       setForm({ ...form, email: e.target.value })
//                     }
//                     required
//                   />
//                 </Form.Group>

//                 <Form.Group className="mb-3">
//                   <Form.Label>Password</Form.Label>
//                   <Form.Control
//                     type="password"
//                     name="password"
//                     onChange={(e) =>
//                       setForm({ ...form, password: e.target.value })
//                     }
//                     required
//                   />
//                 </Form.Group>

//                 <Button type="submit" className="w-100" disabled={loading}>
//                   {loading ? "Processing..." : isSignup ? "Sign Up" : "Login"}
//                 </Button>
//               </Form>

//               <div className="text-center mt-3">
//                 <Button
//                   variant="link"
//                   className="switch-link"
//                   onClick={() => setShowForgot(true)}
//                 >
//                   Forgot Password?
//                 </Button>
//               </div>

//               <div className="switch-auth text-center mt-3">
//                 {isSignup ? (
//                   <>
//                     Already have an account?{" "}
//                     <Button variant="link" onClick={() => setIsSignup(false)}>
//                       Login
//                     </Button>
//                   </>
//                 ) : (
//                   <>
//                     Don't have an account?{" "}
//                     <Button variant="link" onClick={() => setIsSignup(true)}>
//                       Sign Up
//                     </Button>
//                   </>
//                 )}
//               </div>
//             </>
//           ) : (
//             <>
//               {/* FORGOT PASSWORD */}
//               <h3 className="login-title">Forgot Password</h3>

//               <Form onSubmit={handleForgotPassword}>
//                 <Form.Group className="mb-3">
//                   <Form.Label>Enter your registered email</Form.Label>
//                   <Form.Control
//                     type="email"
//                     placeholder="you@example.com"
//                     value={resetEmail}
//                     onChange={(e) => setResetEmail(e.target.value)}
//                     required
//                   />
//                 </Form.Group>
//                 <Button type="submit" className="w-100" disabled={loading}>
//                   {loading ? "Sending..." : "Send Reset Link"}
//                 </Button>
//               </Form>

//               <div className="text-center mt-3">
//                 <Button variant="link" onClick={() => setShowForgot(false)}>
//                   Back to Login
//                 </Button>
//               </div>
//             </>
//           )}
//         </Col>
//       </Row>
//     </Container>
//   );
// };

// export default Login;
import React, { useEffect, useState } from "react";
import { Form, Button, Container, Row, Col, Spinner } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, registerUser, forgotPassword, resetPassword } from "../../features/auth/authThunks";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import "./Login.css";

const Login = () => {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [isSignup, setIsSignup] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [showForgot, setShowForgot] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showReset, setShowReset] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = useParams();

  const { user, loading } = useSelector((state) => state.auth);

  // Detect reset token
  useEffect(() => {
    if (token) {
      setShowReset(true);
      setShowForgot(false);
    }
  }, [token]);

  // Redirect after login + handle expired token
useEffect(() => {
  const token = localStorage.getItem("token");

  // 👉 If token is missing, expired, or invalid → force logout
  if (!token || !user) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
    return;
  }

  // 👉 If user exists and has valid role
  if (user?.role) {
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      subscriptionType: user.subscriptionType || "free",
    };

    localStorage.setItem("user", JSON.stringify(safeUser));

    setTimeout(() => {
      if (user.role.toLowerCase() === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/candidate/dashboard");
      }
    }, 1000);
  }
}, [user, navigate]);

  // Handle login/signup
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (isSignup) {
      if (!form.name || !form.email || !form.password) {
        toast.error("All fields are required");
        return;
      }

      try {
        await dispatch(registerUser(form)).unwrap();
        toast.success("Registration successful! Logging you in...");
        await dispatch(loginUser({ email: form.email, password: form.password })).unwrap();
      } catch (err) {
        toast.error(err || "Registration failed");
      }
    } else {
      try {
        await dispatch(loginUser({ email: form.email, password: form.password })).unwrap();
        toast.success("Login successful!");
      } catch (err) {
        toast.error(err || "Login failed");
      }
    }
  };

  // Forgot Password
  const handleForgotPassword = (e) => {
    e.preventDefault();
    if (!resetEmail) return toast.error("Enter your registered email");
    dispatch(forgotPassword(resetEmail))
      .unwrap()
      .then(() => toast.success("Password reset link sent to your email"))
      .catch((err) => toast.error(err || "Failed to send reset email"));
  };

  // Reset Password
  const handleResetPassword = (e) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) return toast.error("All fields required");
    if (newPassword !== confirmPassword) return toast.error("Passwords do not match");
    dispatch(resetPassword({ token, newPassword }))
      .unwrap()
      .then(() => {
        toast.success("Password reset successful! Redirecting...");
        setTimeout(() => navigate("/login"), 2000);
      })
      .catch((err) => toast.error(err || "Reset failed"));
  };

  return (
    <Container className="login-container">
      <Row className="justify-content-md-center">
        <Col md={5} className="login-box">
          {showReset ? (
            <>
              <h3 className="login-title">Reset Password</h3>
              <Form onSubmit={handleResetPassword}>
                <Form.Group className="mb-3">
                  <Form.Label>New Password</Form.Label>
                  <Form.Control type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Confirm New Password</Form.Label>
                  <Form.Control type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                </Form.Group>
                <Button type="submit" className="w-100" disabled={loading}>
                  {loading ? <Spinner animation="border" size="sm" /> : "Reset Password"}
                </Button>
              </Form>
            </>
          ) : !showForgot ? (
            <>
              <h3 className="login-title">{isSignup ? "Sign Up" : "Login"}</h3>
              <Form onSubmit={handleSubmit}>
                {isSignup && (
                  <Form.Group className="mb-3">
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  </Form.Group>
                )}
                <Form.Group className="mb-3">
                  <Form.Label>Email</Form.Label>
                  <Form.Control type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Password</Form.Label>
                  <Form.Control type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                </Form.Group>
                <Button type="submit" className="w-100" disabled={loading}>
                  {loading ? <Spinner animation="border" size="sm" /> : isSignup ? "Sign Up" : "Login"}
                </Button>
              </Form>

              <div className="text-center mt-3">
                <Button variant="link" onClick={() => setShowForgot(true)}>Forgot Password?</Button>
              </div>

              <div className="switch-auth text-center mt-3">
                {isSignup ? (
                  <>
                    Already have an account? <Button variant="link" onClick={() => setIsSignup(false)}>Login</Button>
                  </>
                ) : (
                  <>
                    Don't have an account? <Button variant="link" onClick={() => setIsSignup(true)}>Sign Up</Button>
                  </>
                )}
              </div>
            </>
          ) : (
            <>
              <h3 className="login-title">Forgot Password</h3>
              <Form onSubmit={handleForgotPassword}>
                <Form.Group className="mb-3">
                  <Form.Label>Enter your registered email</Form.Label>
                  <Form.Control type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} required />
                </Form.Group>
                <Button type="submit" className="w-100" disabled={loading}>
                  {loading ? <Spinner animation="border" size="sm" /> : "Send Reset Link"}
                </Button>
              </Form>
              <div className="text-center mt-3">
                <Button variant="link" onClick={() => setShowForgot(false)}>Back to Login</Button>
              </div>
            </>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default Login;

