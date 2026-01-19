"use client";

import React, { useState, useEffect } from "react";
import { Box, Paper, TextField, Button, Stack, Typography, LinearProgress, IconButton } from "@mui/material";
import { motion, AnimatePresence } from "framer-motion";
import { signIn } from "next-auth/react";
import { toast } from "react-hot-toast";
import Loader from "../common/Loader";
import CloseIcon from "@mui/icons-material/Close";

type FormData = { phone: string; password: string; };

type Props = {
  onClose: () => void;
};

export default function ChatLogin({ onClose }: Props) {
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [botTyping, setBotTyping] = useState(true);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({ phone: "", password: "" });

  const steps = [
    { key: "phone", label: "Enter your phone number" },
    { key: "password", label: "Enter your password", type: "password" },
  ];

  useEffect(() => {
    setBotTyping(true);
    const timeout = setTimeout(() => setBotTyping(false), 700);
    return () => clearTimeout(timeout);
  }, [step]);

  const loginUser = async () => {
    try {
      const result = await signIn("credentials", {
        redirect: false,
        phone: formData.phone,
        password: formData.password,
      });

      if (result?.error) {
        toast.error(result.error);
        return false;
      }

      toast.success("Logged in successfully!");
      return true;
    } catch (err) {
      console.error(err);
      toast.error("Server error");
      return false;
    }
  };

  const handleNext = async () => {
    if (step < steps.length - 1) setStep(step + 1);
    else {
      setLoading(true);
      const success = await loginUser();
      setLoading(false);
      if (success) setCompleted(true);
    }
  };

  return (
    <Box
      sx={{
        position: "fixed",
        inset: 0,
        bgcolor: "rgba(0,0,0,0.5)",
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
              maxWidth: 420,
              width: "100%",
              boxShadow: "0 20px 40px rgba(0,0,0,0.15)",
              bgcolor: "#ffffff",
              position: "relative",
            }}
          >
            {/* Close Button */}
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
                <Loader text="Logging in..." />
              </Box>
            )}

            <Stack spacing={3}>
              <Typography variant="h5" fontWeight="bold" textAlign="center">
                Welcome Back
              </Typography>

              <LinearProgress
                variant="determinate"
                value={((step + (completed ? 1 : 0)) / steps.length) * 100}
                sx={{ borderRadius: 5, height: 8 }}
              />

              <Box sx={{ minHeight: 260, display: "flex", flexDirection: "column", gap: 2 }}>
                <AnimatePresence initial={false}>
                  {completed ? (
                    <motion.div
                      key="completed"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                    >
                      <Paper
                        sx={{
                          p: 3,
                          bgcolor: "linear-gradient(90deg, #43e97b, #38f9d7)",
                          borderRadius: 5,
                          textAlign: "center",
                          boxShadow: 4,
                          color: "#fff",
                        }}
                      >
                        <Typography variant="h6" fontWeight="bold">
                          ✅ Login Successful
                        </Typography>
                        <Typography variant="body2" mt={1}>
                          Welcome back! You are now logged in.
                        </Typography>
                      </Paper>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={step}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.5 }}
                    >
                      {/* Bot bubble */}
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

                      {/* Bot typing animation */}
                      {botTyping && (
                        <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                          {[0, 1, 2].map((i) => (
                            <Box
                              key={i}
                              sx={{
                                width: 8,
                                height: 8,
                                bgcolor: "#ccc",
                                borderRadius: "50%",
                                mr: i < 2 ? 0.5 : 0,
                                animation: `typingDots 1s infinite alternate ${i * 0.2}s`,
                              }}
                            />
                          ))}
                        </Box>
                      )}

                      {/* Input */}
                      {!botTyping && (
                        <TextField
                          fullWidth
                          variant="outlined"
                          size="small"
                          type={steps[step].type || "text"}
                          value={formData[steps[step].key as keyof FormData]}
                          onChange={(e) =>
                            setFormData({ ...formData, [steps[step].key]: e.target.value })
                          }
                          disabled={loading}
                          onKeyDown={(e) => e.key === "Enter" && handleNext()}
                          sx={{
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

                      {/* Next button */}
                      {!botTyping && (
                        <Button
                          variant="contained"
                          fullWidth
                          sx={{
                            mt: 2,
                            py: 1.2,
                            fontWeight: "bold",
                            background: "linear-gradient(90deg, #4a3aff, #8e54e9)",
                            "&:hover": {
                              background: "linear-gradient(90deg, #8e54e9, #4a3aff)",
                            },
                          }}
                          onClick={handleNext}
                          disabled={loading || !formData[steps[step].key as keyof FormData]}
                        >
                          {step === steps.length - 1 ? "Login" : "Next"}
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

      {/* Typing animation keyframes */}
      <style jsx global>{`
        @keyframes typingDots {
          0% { transform: translateY(0); opacity: 0.3; }
          50% { transform: translateY(-4px); opacity: 1; }
          100% { transform: translateY(0); opacity: 0.3; }
        }
      `}</style>
    </Box>
  );
}