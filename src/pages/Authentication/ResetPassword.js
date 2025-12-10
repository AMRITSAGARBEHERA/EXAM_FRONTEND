import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Form, Button, Container } from "react-bootstrap";
import { resetPassword } from "../../features/auth/authThunks";
import { toast } from "react-toastify";

const ResetPassword = () => {
  const { token } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, message } = useSelector((state) => state.auth);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }

    const result = await dispatch(resetPassword({ token, newPassword }));

    if (resetPassword.fulfilled.match(result)) {
      toast.success("Password reset successful! Redirecting to login...");
      setTimeout(() => navigate("/login"), 2500);
    } else {
      toast.error(result.payload || "Failed to reset password");
    }
  };

  return (
    <Container className="mt-5" style={{ maxWidth: "450px" }}>
      <h3 className="text-center mb-4">Reset Password</h3>

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3">
          <Form.Label>New Password</Form.Label>
          <Form.Control
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Enter new password"
            required
          />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Confirm Password</Form.Label>
          <Form.Control
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            required
          />
        </Form.Group>

        <Button
          type="submit"
          className="w-100"
          disabled={loading}
          variant="primary"
        >
          {loading ? "Resetting..." : "Reset Password"}
        </Button>
      </Form>
    </Container>
  );
};

export default ResetPassword;
