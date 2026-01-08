import React, { useState } from "react";
import styled from "styled-components";
import TextInput from "./TextInput";
import Button from "./Button";
import { UserSignIn } from "../api";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../redux/reducers/userSlice";
import { Snackbar, Alert } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../firebase";
import axios from "axios";
import { validateEmail } from "../utils/validators";
import { Mail, Lock, LogIn } from "lucide-react";

/* ---------- Styles ---------- */

const Container = styled.div`
  width: 100%;
  max-width: 500px;
  display: flex;
  flex-direction: column;
  gap: 36px;
`;

const Title = styled.div`
  font-size: 30px;
  font-weight: 800;
`;

const Span = styled.div`
  font-size: 16px;
  color: ${({ theme }) => theme.text_secondary + 90};
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  color: ${({ theme }) => theme.text_secondary};
  font-size: 14px;

  &::before,
  &::after {
    content: "";
    flex: 1;
    height: 1px;
    background: ${({ theme }) => theme.text_secondary + 30};
  }
`;

/* ---------- Component ---------- */

const SignIn = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [toast, setToast] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  /* ---------- Validation ---------- */

  const validateInputs = () => {
    if (!email || !password) {
      setToast({
        open: true,
        message: "Please fill in all fields",
        severity: "warning",
      });
      return false;
    }

    if (!validateEmail(email)) {
      setToast({
        open: true,
        message: "Please enter a valid email address",
        severity: "error",
      });
      return false;
    }

    return true;
  };

  /* ---------- EMAIL LOGIN ---------- */

  const handleSignIn = async () => {
    if (!validateInputs()) return;

    try {
      setLoading(true);

      const res = await UserSignIn({ email, password });

      localStorage.setItem("fittrack-app-token", res.data.token);
      dispatch(loginSuccess(res.data));

      setToast({
        open: true,
        message: "Login successful",
        severity: "success",
      });

      setTimeout(() => navigate("/dashboard"), 600);
    } catch (err) {
      setToast({
        open: true,
        message:
          err?.response?.data?.message || "Invalid email or password",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  /* ---------- GOOGLE LOGIN ---------- */

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();

      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/user/google`,
        { token }
      );

      localStorage.setItem("fittrack-app-token", res.data.token);
      dispatch(loginSuccess(res.data));

      navigate("/dashboard");
    } catch (err) {
      console.error(err);
      setToast({
        open: true,
        message: "Google login failed. Please try again.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container>
      <div>
        <Title>Welcome Back</Title>
        <Span>Sign in to continue to FitTrack</Span>
      </div>

      <div style={{ display: "flex", gap: "20px", flexDirection: "column" }}>
        <TextInput
          label="Email Address"
          placeholder="Enter your email"
          value={email}
          handleChange={(e) => setEmail(e.target.value)}
          icon={Mail}
        />

        <TextInput
          label="Password"
          placeholder="Enter your password"
          password
          value={password}
          handleChange={(e) => setPassword(e.target.value)}
          icon={Lock}
        />

        <Button
          text={loading ? "Signing In..." : "Sign In"}
          onClick={handleSignIn}
          isdisabled={loading}
          icon={LogIn}
        />

        <Divider>OR</Divider>

        <Button
          text="Continue with Google"
          onClick={handleGoogleLogin}
          isdisabled={loading}
        />
      </div>

      <Snackbar
        open={toast.open}
        autoHideDuration={3000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert severity={toast.severity}>{toast.message}</Alert>
      </Snackbar>
    </Container>
  );
};

export default SignIn;
