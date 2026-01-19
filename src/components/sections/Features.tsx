"use client";

import { Box, Typography, Paper, Stack } from "@mui/material";
import { motion } from "framer-motion";
import ChatIcon from "@mui/icons-material/Chat";
import LockIcon from "@mui/icons-material/Lock";
import DuoIcon from "@mui/icons-material/Duo";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import NotificationsActiveIcon from "@mui/icons-material/NotificationsActive";
import DevicesIcon from "@mui/icons-material/Devices";

const features = [
  {
    id: 1,
    title: "Real-Time Messaging",
    description:
      "Stay connected with instant, reliable, and lag-free conversations powered by WebSockets for true real-time interaction.",
    icon: <ChatIcon fontSize="large" />,
    color: "linear-gradient(135deg, #1976d2, #42a5f5)",
  },
  {
    id: 2,
    title: "Private & Encrypted Chats",
    description:
      "Your messages are protected with end-to-end encryption, ensuring complete privacy and secure communication at all times.",
    icon: <LockIcon fontSize="large" />,
    color: "linear-gradient(135deg, #2e7d32, #66bb6a)",
  },
  {
    id: 3,
    title: "Voice & Video Calling",
    description:
      "Enjoy crystal-clear voice calls and high-quality video chats with smooth performance and minimal latency.",
    icon: <DuoIcon fontSize="large" />,
    color: "linear-gradient(135deg, #d32f2f, #ef5350)",
  },
  {
    id: 4,
    title: "React & Reply to Messages",
    description:
      "Engage more meaningfully — react with emojis or reply to a specific message to keep every conversation organized.",
    icon: <EmojiEmotionsIcon fontSize="large" />,
    color: "linear-gradient(135deg, #7b1fa2, #ba68c8)",
  },
  {
    id: 5,
    title: "Read Receipts & Notifications",
    description:
      "Stay informed with smart read receipts, message indicators, and real-time unread message notifications.",
    icon: <NotificationsActiveIcon fontSize="large" />,
    color: "linear-gradient(135deg, #f57c00, #ffb74d)",
  },
  {
    id: 6,
    title: "Seamless Multi-Device Login",
    description:
      "Access your chats from multiple devices simultaneously — messages stay synced everywhere, automatically.",
    icon: <DevicesIcon fontSize="large" />,
    color: "linear-gradient(135deg, #0288d1, #4fc3f7)",
  },
];

export default function FeaturesSection() {
  return (
    <Box
      sx={{
        py: { xs: 10, md: 16 },
        px: { xs: 3, md: 8 },
        bgcolor: "linear-gradient(180deg, #f8faff 0%, #ffffff 100%)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background Glow */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5 }}
        style={{
          position: "absolute",
          top: "-100px",
          right: "-120px",
          width: "380px",
          height: "380px",
          background:
            "radial-gradient(circle at center, rgba(25,118,210,0.2), transparent 70%)",
          filter: "blur(100px)",
          zIndex: 0,
        }}
      />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, delay: 0.3 }}
        style={{
          position: "absolute",
          bottom: "-120px",
          left: "-120px",
          width: "380px",
          height: "380px",
          background:
            "radial-gradient(circle at center, rgba(156,39,176,0.2), transparent 70%)",
          filter: "blur(100px)",
          zIndex: 0,
        }}
      />

      {/* Section Title */}
      <Stack spacing={2} alignItems="center" mb={10} position="relative" zIndex={2}>
        <Typography
          variant="h3"
          fontWeight="bold"
          sx={{
            background: "linear-gradient(90deg,#1976d2,#42a5f5)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            textAlign: "center",
            letterSpacing: 0.5,
          }}
        >
          Essential Features for Modern Communication
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          maxWidth="700px"
          textAlign="center"
        >
          Designed to deliver clarity, speed, and privacy — everything you need for
          effortless, next-gen conversations.
        </Typography>
      </Stack>

      {/* Feature Cards */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 5,
          position: "relative",
          zIndex: 2,
        }}
      >
        {features.map((feature, index) => (
          <motion.div
            key={feature.id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{
              delay: index * 0.1,
              duration: 0.6,
              type: "spring",
              stiffness: 80,
            }}
            viewport={{ once: true }}
          >
            <Paper
              elevation={0}
              whileHover={{
                scale: 1.05,
                boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
              }}
              component={motion.div}
              sx={{
                p: 5,
                borderRadius: 4,
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                background: "rgba(255, 255, 255, 0.9)",
                border: "1px solid rgba(25,118,210,0.1)",
                backdropFilter: "blur(16px)",
                transition: "all 0.4s ease",
              }}
            >
              <Box
                sx={{
                  width: 75,
                  height: 75,
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: feature.color,
                  color: "white",
                  mb: 3,
                  boxShadow: "0 6px 15px rgba(0,0,0,0.15)",
                }}
              >
                {feature.icon}
              </Box>
              <Typography variant="h6" fontWeight="bold" mb={1}>
                {feature.title}
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: "text.secondary", lineHeight: 1.6 }}
              >
                {feature.description}
              </Typography>
            </Paper>
          </motion.div>
        ))}
      </Box>
    </Box>
  );
}