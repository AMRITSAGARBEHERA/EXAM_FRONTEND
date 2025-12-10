// import React, { useEffect, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { registerUser } from "../../features/auth/authThunks";
// import { Form, Button, Container, Row, Col, Spinner } from "react-bootstrap";
// import { toast } from "react-toastify"; // ✅ Import toast
// import "./Register.css";

// const Register = () => {
//   const dispatch = useDispatch();
//   const { loading, message, error } = useSelector((state) => state.auth);

//   const [form, setForm] = useState({ name: "", email: "", password: "" });

//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     try {
//       const result = await dispatch(registerUser(form)).unwrap();
//       toast.success(result.message || "Registration successful!");
//     } catch (err) {
//       toast.error(err || "Registration failed!");
//     }
//   };

//   return (
//     <Container className="register-container">
//       <Row className="justify-content-md-center">
//         <Col md={5} className="register-box">
//           <h3 className="register-title">Create an Account</h3>

//           <Form onSubmit={handleSubmit}>
//             <Form.Group className="mb-3">
//               <Form.Label>Full Name</Form.Label>
//               <Form.Control
//                 type="text"
//                 name="name"
//                 onChange={handleChange}
//                 required
//               />
//             </Form.Group>

//             <Form.Group className="mb-3">
//               <Form.Label>Email</Form.Label>
//               <Form.Control
//                 type="email"
//                 name="email"
//                 onChange={handleChange}
//                 required
//               />
//             </Form.Group>

//             <Form.Group className="mb-3">
//               <Form.Label>Password</Form.Label>
//               <Form.Control
//                 type="password"
//                 name="password"
//                 onChange={handleChange}
//                 required
//               />
//             </Form.Group>

//             <Button
//               variant="primary"
//               type="submit"
//               className="w-100"
//               disabled={loading}
//             >
//               {loading ? (
//                 <>
//                   <Spinner animation="border" size="sm" role="status" />
//                   &nbsp;Registering...
//                 </>
//               ) : (
//                 "Register"
//               )}
//             </Button>
//           </Form>

//           <div className="text-center mt-3">
//             <p className="register-switch">
//               Already have an account?{" "}
//               <a href="/" className="switch-link">
//                 Login
//               </a>
//             </p>
//           </div>
//         </Col>
//       </Row>
//     </Container>
//   );
// };

// export default Register;
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerUser } from "../../features/auth/authThunks";
import { Form, Button, Container, Row, Col, Spinner } from "react-bootstrap";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "./Register.css";

const Register = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { loading } = useSelector((state) => state.auth);

  // Form state with optional subscriptionType (free by default)
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    subscriptionType: "free", // free/premium
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.password) {
      toast.error("All fields are required");
      return;
    }

    try {
      // Call register thunk
      const result = await dispatch(registerUser(form)).unwrap();
      toast.success(result.message || "Registration successful!");

      // Automatically login after registration
      const loginResult = await dispatch(
        registerUser({ email: form.email, password: form.password })
      ).unwrap();

      // Store minimal user info locally
      const safeUser = {
        id: loginResult.id,
        name: loginResult.name,
        email: loginResult.email,
        role: loginResult.role,
        subscriptionType: loginResult.subscriptionType || "free",
      };
      localStorage.setItem("user", JSON.stringify(safeUser));

      navigate("/candidate/dashboard"); // Redirect to exam dashboard
    } catch (err) {
      toast.error(err || "Registration failed");
    }
  };

  return (
    <Container className="register-container">
      <Row className="justify-content-md-center">
        <Col md={5} className="register-box">
          <h3 className="register-title">Create an Account</h3>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Full Name</Form.Label>
              <Form.Control
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Email</Form.Label>
              <Form.Control
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Password</Form.Label>
              <Form.Control
                type="password"
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="Enter password"
                required
              />
            </Form.Group>

            {/* Optional: select subscription type if you allow paid registration */}
            {/* <Form.Group className="mb-3">
              <Form.Label>Subscription</Form.Label>
              <Form.Select
                name="subscriptionType"
                value={form.subscriptionType}
                onChange={handleChange}
              >
                <option value="free">Free (Sample 50 questions)</option>
                <option value="premium">Premium (Full access)</option>
              </Form.Select>
            </Form.Group> */}

            <Button
              variant="primary"
              type="submit"
              className="w-100"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spinner animation="border" size="sm" role="status" /> Registering...
                </>
              ) : (
                "Register"
              )}
            </Button>
          </Form>

          <div className="text-center mt-3">
            <p className="register-switch">
              Already have an account?{" "}
              <Button variant="link" onClick={() => navigate("/login")}>
                Login
              </Button>
            </p>
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default Register;
