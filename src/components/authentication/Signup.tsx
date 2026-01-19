/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useState, useEffect } from "react";
import {
  Box,
  Paper,
  TextField,
  Button,
  Stack,
  Typography,
  IconButton,
  LinearProgress,
  InputAdornment,
} from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import Loader from "../common/Loader";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import CloseIcon from "@mui/icons-material/Close";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CancelIcon from "@mui/icons-material/Cancel";
import axios from "axios";
import { API_ENDPOINTS } from "@/utils/apiEndpoint";
import toast from "react-hot-toast";

type FormData = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
};

type FormErrors = {
  [key in keyof FormData]?: string;
};

type Props = {
  onClose: () => void;
};

export default function ChatSignup({ onClose }: Props) {
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [botTyping, setBotTyping] = useState(true);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const router = useRouter();

  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const steps: { key: keyof FormData; type?: string; label: string }[] = [
    { key: "fullName", label: "What's your full name?" },
    { key: "email", label: "Enter your email address" },
    { key: "phone", label: "Enter your phone number" },
    { key: "password", label: "Create a password", type: "password" },
    { key: "confirmPassword", label: "Confirm your password", type: "password" },
  ];

  useEffect(() => {
    setBotTyping(true);
    const timeout = setTimeout(() => setBotTyping(false), 700);
    return () => clearTimeout(timeout);
  }, [step]);

  const validateField = (key: keyof FormData, value: string): string => {
    if (!value) return "This field is required";

    if (key === "email") {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "Please enter a valid email";
    }

    if (key === "phone") {
      if (!/^\d{10}$/.test(value)) return "Phone number must be 10 digits";
    }

    if (key === "password") {
      if (!/^(?=.*[A-Z])(?=.*\d).{8,}$/.test(value))
        return "Password must be 8+ chars, include 1 uppercase & 1 number";
    }

    if (key === "confirmPassword") {
      if (value !== formData.password) return "Passwords do not match";
    }

    return "";
  };

  const validateStep = (): boolean => {
    const key = steps[step].key;
    const error = validateField(key, formData[key]);
    setErrors({ [key]: error });
    return !error;
  };

  const handleNext = async () => {
    if (!validateStep()) return;

    if (step < steps.length - 1) setStep(step + 1);
    else {
      setLoading(true);
      const success = await registerStudent();
      setLoading(false);
      if (success) setCompleted(true);
    }
  };

  const handleInputChange = (key: keyof FormData, value: string) => {
    setFormData({ ...formData, [key]: value });
    setErrors({ ...errors, [key]: validateField(key, value) });
  };

  const getButtonDisabled = () => {
    const key = steps[step].key;
    const value = formData[key];
    return !value || !!errors[key];
  };

  const registerStudent = async () => {
    try {
      const { fullName, email, phone, password } = formData;

      const response = await axios.post(API_ENDPOINTS.SIGN_UP, {
        fullName,
        email,
        phone,
        password,
      });

      if (response.status !== 201) {
        toast.error(response.data.message || "Registration failed");
        return false;
      }

      const loginResult = await signIn("credentials", {
        redirect: true,
        email,
        phone,
        password,
      });

      if (!loginResult?.error) {
        router.push("/chat");
      } else {
        toast.error("Login failed: " + loginResult.error);
        return false;
      }

      return true;
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Server error");
      return false;
    }
  };

  return (
    <Box
      sx={{
        position: "fixed",
        inset: 0,
        bgcolor: "rgba(0,0,0,0.45)",
        backdropFilter: "blur(3px)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        px: 2,
        zIndex: 9999,
      }}
    >
      <AnimatePresence>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.8, opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Paper
            sx={{
              p: 4,
              borderRadius: 6,
              maxWidth: 450,
              width: "100%",
              boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
              bgcolor: "#ffffff",
              position: "relative",
            }}
          >
            <IconButton
              onClick={onClose}
              sx={{
                position: "absolute",
                top: 12,
                right: 12,
                color: "gray.500",
                "&:hover": { color: "gray.700" },
              }}
            >
              <CloseIcon />
            </IconButton>

            <Stack spacing={3}>
              <Typography variant="h5" fontWeight="bold" textAlign="center">
                Sign Up
              </Typography>

              <LinearProgress
                variant="determinate"
                value={((step + (completed ? 1 : 0)) / steps.length) * 100}
                sx={{ borderRadius: 5, height: 8 }}
              />

              <Box sx={{ minHeight: 320, display: "flex", flexDirection: "column", gap: 2 }}>
                <AnimatePresence initial={false}>
                  {loading && (
                    <Box
                      sx={{
                        position: "absolute",
                        inset: 0,
                        bgcolor: "rgba(255,255,255,0.85)",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        borderRadius: 6,
                        zIndex: 10,
                      }}
                    >
                      <Loader text="Registering..." />
                    </Box>
                  )}

                  {!completed  && (
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.5 }}
                    >
                      {/* Bot Bubble */}
                      <Paper
                        sx={{
                          p: 2.5,
                          maxWidth: "80%",
                          bgcolor: "#4a3aff",
                          borderRadius: "18px 18px 18px 0px",
                          boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                          mb: 1.5,
                          alignSelf: "flex-start",
                          color: "#fff",
                        }}
                      >
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {steps[step].label}
                        </Typography>
                      </Paper>

                      {/* Typing Indicator */}
                      {botTyping && (
                        <Box sx={{ display: "flex", alignItems: "center", mb: 1, ml: 2 }}>
                          {[0, 1, 2].map((i) => (
                            <motion.div
                              key={i}
                              animate={{ y: [0, -5, 0] }}
                              transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.2 }}
                              style={{
                                width: 8,
                                height: 8,
                                borderRadius: "50%",
                                backgroundColor: "white",
                                marginRight: 5,
                              }}
                            />
                          ))}
                        </Box>
                      )}

                      {/* User Input */}
                      {!botTyping && (
                        <TextField
                          fullWidth
                          variant="outlined"
                          size="small"
                          type={steps[step].type || "text"}
                          value={formData[steps[step].key as keyof FormData]}
                          onChange={(e) =>
                            handleInputChange(
                              steps[step].key as keyof FormData,
                              e.target.value
                            )
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              if (validateStep()) handleNext();
                            }
                          }}
                          error={!!errors[steps[step].key]}
                          helperText={errors[steps[step].key]}
                          InputProps={{
                            endAdornment: formData[steps[step].key as keyof FormData] ? (
                              <InputAdornment position="end">
                                {!errors[steps[step].key] ? (
                                  <CheckCircleIcon sx={{ color: "green" }} />
                                ) : (
                                  <CancelIcon sx={{ color: "red" }} />
                                )}
                              </InputAdornment>
                            ) : null,
                          }}
                          sx={{
                            mt: 1,
                            "& .MuiOutlinedInput-root": {
                              borderRadius: 3,
                              "&.Mui-focused fieldset": {
                                borderColor: "#4a3aff",
                                boxShadow: "0 0 8px rgba(74,58,255,0.3)",
                              },
                            },
                          }}
                        />
                      )}

                      {/* Next Button */}
                      {!botTyping && (
                        <Button
                          variant="contained"
                          fullWidth
                          sx={{
                            mt: 2,
                            py: 1.5,
                            borderRadius: 3,
                            fontWeight: "bold",
                            background: "linear-gradient(90deg, #4a3aff, #8e54e9)",
                            color: "#fff",
                            "&:hover": {
                              background: "linear-gradient(90deg, #8e54e9, #4a3aff)",
                              boxShadow: "0 0 15px rgba(56,249,215,0.5)",
                            },
                          }}
                          onClick={handleNext}
                          disabled={getButtonDisabled()}
                        >
                          {step === steps.length - 1 ? "Sign Up" : "Next"}
                        </Button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </Box>
            </Stack>
          </Paper>
        </motion.div>
      </AnimatePresence>
    </Box>
  );
}