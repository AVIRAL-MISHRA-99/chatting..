// app/try-demo/page.tsx
"use client";

import React, { useState } from "react";
import {
  Box,
  Typography,
  Button,
  TextField,
  Paper,
  Fade,
  Grid,
} from "@mui/material";
import { motion } from "framer-motion";
import { Lightbulb, Keyboard, CheckCircle } from "@mui/icons-material";

const FloatingBubble = ({
  size,
  color,
  left,
  top,
  delay,
}: {
  size: number;
  color: string;
  left: string;
  top: string;
  delay: number;
}) => (
  <motion.div
    initial={{ y: 0 }}
    animate={{ y: [0, -20, 0] }}
    transition={{
      duration: 6,
      repeat: Infinity,
      delay,
      ease: "easeInOut",
    }}
    style={{
      position: "absolute",
      left,
      top,
      width: size,
      height: size,
      borderRadius: "50%",
      background: color,
      filter: "blur(60px)",
      opacity: 0.35,
      zIndex: 0,
    }}
  />
);

const TryDemoPage: React.FC = () => {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<string | null>(null);

  const handleSubmit = () => {
    if (!input.trim()) return;
    setResult(`✨ You entered: ${input}`);
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        px: 3,
        py: 8,
        position: "relative",
        overflow: "hidden",
        background: "linear-gradient(135deg, #f8fbff 0%, #eef5ff 100%)",
      }}
    >
      {/* Floating bubbles */}
      <FloatingBubble
        size={200}
        color="rgba(25, 118, 210, 0.4)"
        left="10%"
        top="20%"
        delay={0}
      />
      <FloatingBubble
        size={250}
        color="rgba(66, 165, 245, 0.4)"
        left="70%"
        top="10%"
        delay={1.5}
      />
      <FloatingBubble
        size={180}
        color="rgba(21, 101, 192, 0.35)"
        left="20%"
        top="70%"
        delay={2}
      />
      <FloatingBubble
        size={220}
        color="rgba(100, 181, 246, 0.4)"
        left="80%"
        top="65%"
        delay={0.8}
      />

      {/* Content layer */}
      <Box sx={{ position: "relative", zIndex: 1, width: "100%" }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <Typography
            variant="h2"
            sx={{
              fontWeight: 800,
              mb: 2,
              textAlign: "center",
              fontSize: { xs: "2.4rem", md: "3.3rem" },
              background: "linear-gradient(90deg, #0d47a1, #42a5f5)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Try Our Demo 🚀
          </Typography>
          <Typography
            variant="body1"
            sx={{
              mb: 6,
              textAlign: "center",
              color: "text.secondary",
              maxWidth: 650,
              mx: "auto",
              fontSize: "1.1rem",
              lineHeight: 1.7,
            }}
          >
            Experience the platform instantly. Enter a value below and see
            results in real time. No sign-up, no hassle — just a quick preview
            of how it works.
          </Typography>
        </motion.div>

        {/* Demo Input Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <Paper
            elevation={8}
            sx={{
              p: { xs: 4, md: 5 },
              borderRadius: 5,
              width: "100%",
              maxWidth: 520,
              mx: "auto",
              display: "flex",
              flexDirection: "column",
              gap: 3,
              bgcolor: "white",
              boxShadow:
                "0 12px 40px rgba(0,0,0,0.1), inset 0 0 0 1px rgba(255,255,255,0.2)",
            }}
          >
            <TextField
              fullWidth
              label="Enter something..."
              variant="outlined"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: 3,
                  bgcolor: "#f9fafc",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    bgcolor: "#f1f6ff",
                  },
                },
              }}
            />

            <Button
              variant="contained"
              color="primary"
              onClick={handleSubmit}
              sx={{
                py: 1.6,
                fontWeight: 700,
                fontSize: "1.05rem",
                borderRadius: 3,
                textTransform: "none",
                background: "linear-gradient(90deg, #1976d2, #42a5f5)",
                boxShadow: "0 8px 24px rgba(25, 118, 210, 0.35)",
                transition: "all 0.3s ease",
                "&:hover": {
                  transform: "translateY(-2px)",
                  background: "linear-gradient(90deg, #1565c0, #1e88e5)",
                  boxShadow: "0 10px 28px rgba(25, 118, 210, 0.45)",
                },
              }}
            >
              Submit
            </Button>

            <Fade in={!!result}>
              <Box
                sx={{
                  mt: 2,
                  p: 2.5,
                  borderRadius: 3,
                  bgcolor: "#e3f2fd",
                  border: "1px solid #90caf9",
                  textAlign: "center",
                  boxShadow: "inset 0 0 8px rgba(0,0,0,0.05)",
                }}
              >
                <Typography
                  variant="body1"
                  sx={{ fontWeight: 600, color: "#1565c0" }}
                >
                  {result}
                </Typography>
              </Box>
            </Fade>
          </Paper>
        </motion.div>

        {/* How it works section */}
        <Box sx={{ mt: 12, width: "100%", maxWidth: 1000, mx: "auto" }}>
          <Typography
            variant="h4"
            sx={{
              fontWeight: 800,
              mb: 8,
              textAlign: "center",
              color: "#0d47a1",
            }}
          >
            How It Works
          </Typography>

          <Grid container spacing={5}>
            {[
              {
                icon: <Lightbulb sx={{ fontSize: 50, color: "#1565c0" }} />,
                title: "Step 1: Think",
                desc: "Type in any word, phrase, or input you want to try.",
              },
              {
                icon: <Keyboard sx={{ fontSize: 50, color: "#1565c0" }} />,
                title: "Step 2: Submit",
                desc: "Hit the submit button or press Enter to run the demo.",
              },
              {
                icon: <CheckCircle sx={{ fontSize: 50, color: "#1565c0" }} />,
                title: "Step 3: See Results",
                desc: "Instantly view your output and experience the power.",
              },
            ].map((step, i) => (
              <Box key={i}>
                <motion.div
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.2 }}
                >
                  <Paper
                    elevation={5}
                    sx={{
                      p: 5,
                      borderRadius: 5,
                      textAlign: "center",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 2,
                      bgcolor: "white",
                      boxShadow: "0 12px 32px rgba(0,0,0,0.08)",
                      transition: "all 0.3s ease",
                      "&:hover": {
                        transform: "translateY(-5px)",
                        boxShadow: "0 16px 40px rgba(0,0,0,0.12)",
                      },
                    }}
                  >
                    {step.icon}
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 700, mb: 1, color: "#1565c0" }}
                    >
                      {step.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: "text.secondary", fontSize: "1rem" }}
                    >
                      {step.desc}
                    </Typography>
                  </Paper>
                </motion.div>
              </Box>
            ))}
          </Grid>
        </Box>
      </Box>
    </Box>
  );
};

export default TryDemoPage;