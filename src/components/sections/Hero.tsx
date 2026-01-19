// components/HeroSection.tsx
"use client";

import {
  Box,
  Typography,
  Button,
  Stack,
  Paper,
  Dialog,
} from "@mui/material";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import ChatSignup from "../authentication/Signup";

const messages = [
  { id: 1, text: "Hey 👋, welcome to ChatPro!" },
  { id: 2, text: "Connect instantly with friends & teams." },
  { id: 3, text: "Fast. Secure. Scalable. 🚀" },
];

export default function HeroSection() {
  const [openSignup, setOpenSignup] = useState(false);
  const { data: session, status } = useSession();
  const router = useRouter();

  // ✅ Redirect authenticated users to chat
  useEffect(() => {
    if (status === "authenticated" && session?.user) {
      router.push("/chat");
    }
  }, [status, session, router]);

  return (
    <Box
      sx={{
        minHeight: "85vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: { xs: 3, md: 8 },
        py: { xs: 6, md: 10 },
        background: "white",
      }}
    >
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={{ xs: 6, md: 10 }}
        alignItems="center"
        maxWidth="lg"
        sx={{ width: "100%" }}
      >
        {/* Left Content */}
        <Stack spacing={4} flex={1}>
          <Typography
            variant="h2"
            fontWeight="bold"
            sx={{
              lineHeight: 1.2,
              background: "linear-gradient(90deg, #1976d2, #42a5f5)",
              backgroundClip: "text",
              textFillColor: "transparent",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            Chat Smarter.{" "}
            <Typography
              component="span"
              sx={{
                color: "#2e7d32",
                fontWeight: "bold",
              }}
            >
              Connect Faster.
            </Typography>
          </Typography>

          <Typography
            variant="h6"
            color="text.secondary"
            sx={{ maxWidth: 500 }}
          >
            Experience seamless real-time messaging with secure, scalable, and
            modern chat features built just for you.
          </Typography>

          <Stack direction="row" spacing={2}>
            <Button
              variant="contained"
              size="large"
              onClick={() => setOpenSignup(true)}
              sx={{
                borderRadius: "30px",
                px: 4,
                py: 1.2,
                textTransform: "none",
                fontSize: "1.1rem",
                boxShadow: "0 6px 18px rgba(25, 118, 210, 0.3)",
                "&:hover": {
                  boxShadow: "0 8px 20px rgba(25, 118, 210, 0.5)",
                },
              }}
            >
              Get Started
            </Button>
            <Button
              variant="outlined"
              size="large"
              onClick={() => router.push("/try-demo")}
              sx={{
                borderRadius: "30px",
                px: 4,
                py: 1.2,
                textTransform: "none",
                fontSize: "1.1rem",
                borderWidth: 2,
                "&:hover": {
                  borderWidth: 2,
                  bgcolor: "rgba(25,118,210,0.04)",
                },
              }}
            >
              Try Demo
            </Button>
          </Stack>
        </Stack>

        {/* Right Chat Animation */}
        <Stack
          flex={1}
          spacing={2}
          component={motion.div}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          {messages.map((msg, index) => (
            <Paper
              key={msg.id}
              component={motion.div}
              initial={{ opacity: 0, x: index % 2 === 0 ? -50 : 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.5 }}
              sx={{
                p: 2,
                maxWidth: "80%",
                alignSelf: index % 2 === 0 ? "flex-start" : "flex-end",
                borderRadius: 4,
                boxShadow: "0 4px 16px rgba(0,0,0,0.08)",
                bgcolor: index % 2 === 0 ? "primary.light" : "grey.100",
                color: index % 2 === 0 ? "white" : "text.primary",
              }}
            >
              <Typography>{msg.text}</Typography>
            </Paper>
          ))}

          {/* Typing Dots */}
          <Paper
            sx={{
              p: 1.5,
              maxWidth: "40%",
              alignSelf: "flex-start",
              borderRadius: 4,
              bgcolor: "grey.200",
              boxShadow: "0 3px 10px rgba(0,0,0,0.08)",
            }}
          >
            <Stack direction="row" spacing={0.8}>
              {[0.2, 0.4, 0.6].map((delay, i) => (
                <motion.span
                  key={i}
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: "#555",
                  }}
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.6,
                    delay,
                  }}
                />
              ))}
            </Stack>
          </Paper>
        </Stack>
      </Stack>

      {/* Signup Modal */}
      <Dialog
        open={openSignup}
        onClose={() => setOpenSignup(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 2,
          },
        }}
      >
        <ChatSignup onClose={() => setOpenSignup(false)} />
      </Dialog>
    </Box>
  );
}