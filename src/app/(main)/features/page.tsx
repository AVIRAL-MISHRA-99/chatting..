"use client";

import React, { JSX, useState } from "react";
import { Box, Typography, Paper, Chip, Button } from "@mui/material";
import { motion } from "framer-motion";
import {
  Chat,
  Call,
  VideoCall,
  EmojiEmotions,
  Star,
  Person,
  Delete,
  Block,
  Lock,
  Mic,
  Search,
  Report,
  Group,
  RecordVoiceOver,
  TextSnippet,
  CloudUpload,
  Visibility,
  PeopleAlt,
  Send,
  FavoriteBorder,
  Translate,
  CalendarMonth,
  MarkUnreadChatAlt,
  DataSaverOn,
  LightMode,
  ChatBubbleOutline,
  PictureAsPdf,
  IntegrationInstructions,
  SmartToy,
  Poll,
} from "@mui/icons-material";

// --- Feature Type ---
type Feature = {
  icon: JSX.Element;
  title: string;
  description: string;
  upcoming?: boolean;
};

// --- Categorized Features ---
const categorizedFeatures: { category: string; items: Feature[] }[] = [
  {
    category: "Messaging",
    items: [
      { icon: <Chat fontSize="large" color="primary" />, title: "Private Conversations", description: "Engage in secure, one-on-one chats with advanced encryption ensuring complete privacy and data integrity." },
      { icon: <Send fontSize="large" color="primary" />, title: "Real-Time Messaging", description: "Exchange messages instantly with ultra-fast, low-latency communication powered by WebSocket technology." },
      { icon: <EmojiEmotions fontSize="large" color="primary" />, title: "Message Reactions", description: "Respond naturally with quick emoji reactions to individual messages without breaking the conversation flow." },
      { icon: <TextSnippet fontSize="large" color="primary" />, title: "Message Reactions 2.0", description: "Introducing custom emoji packs and advanced quick-reply reactions for richer communication.", upcoming: true },
      { icon: <Star fontSize="large" color="primary" />, title: "Starred Messages", description: "Mark and revisit important messages anytime using your personal starred list for better organization." },
      { icon: <MarkUnreadChatAlt fontSize="large" color="primary" />, title: "Smart Notifications", description: "AI learns your activity patterns and prioritizes important notifications while silencing distractions.", upcoming: true },
    ],
  },
  {
    category: "Voice & Video",
    items: [
      { icon: <Call fontSize="large" color="primary" />, title: "High-Quality Voice Calls", description: "Experience crystal-clear audio calls optimized for stable connectivity and minimal background noise." },
      { icon: <VideoCall fontSize="large" color="primary" />, title: "HD Video Meetings", description: "Connect face-to-face with smooth, high-definition video conferencing directly within the chat platform." },
      { icon: <Mic fontSize="large" color="primary" />, title: "Voice Message Transcription", description: "Convert voice notes into readable text using AI-powered speech-to-text transcription for convenience." },
      { icon: <RecordVoiceOver fontSize="large" color="primary" />, title: "Group Voice Channels", description: "Host real-time voice discussions with multiple participants in organized, persistent channels.", upcoming: true },
      { icon: <Translate fontSize="large" color="primary" />, title: "Instant Message Translation", description: "Break language barriers with AI-driven message translation that works instantly across global chats.", upcoming: true },
    ],
  },
  {
    category: "Productivity & Social",
    items: [
      { icon: <Group fontSize="large" color="primary" />, title: "Friend Requests & Contacts", description: "Build trusted connections with verified friend requests and detailed contact management tools." },
      { icon: <PeopleAlt fontSize="large" color="primary" />, title: "Profile Insights", description: "View profile details, shared media, and activity summaries directly from the chat interface." },
      { icon: <Search fontSize="large" color="primary" />, title: "Advanced Search", description: "Locate friends, messages, or keywords instantly with optimized and indexed search functionality." },
      { icon: <Poll fontSize="large" color="primary" />, title: "Polls & Surveys", description: "Engage your groups with quick polls and interactive feedback tools built into the chat experience.", upcoming: true },
      { icon: <IntegrationInstructions fontSize="large" color="primary" />, title: "Third-Party Integrations", description: "Integrate productivity tools like Google Drive, Notion, or GitHub for seamless collaboration.", upcoming: true },
      { icon: <SmartToy fontSize="large" color="primary" />, title: "AI Smart Replies", description: "Get quick, context-aware suggestions for faster responses powered by on-device AI models.", upcoming: true },
    ],
  },
  {
    category: "Privacy & Security",
    items: [
      { icon: <Person fontSize="large" color="primary" />, title: "Online Presence", description: "See who’s online in real time with presence indicators that reflect current user activity status." },
      { icon: <Delete fontSize="large" color="primary" />, title: "Smart Message Deletion", description: "Remove messages for yourself or for everyone in a conversation with complete transparency and control." },
      { icon: <Block fontSize="large" color="primary" />, title: "Chat Blocking & Privacy Controls", description: "Manage your interactions confidently by blocking unwanted users or restricting message access." },
      { icon: <Lock fontSize="large" color="primary" />, title: "Encrypted Storage", description: "All messages are stored using strong AES encryption to keep your data safe, even at rest." },
      { icon: <Report fontSize="large" color="primary" />, title: "User Reporting", description: "Easily report users or suspicious activity — our moderation tools ensure a safe communication environment." },
      { icon: <DataSaverOn fontSize="large" color="primary" />, title: "Data Saver Mode", description: "Optimize bandwidth usage without compromising performance — ideal for limited connectivity environments.", upcoming: true },
    ],
  },
  {
    category: "Customization & UI",
    items: [
      { icon: <FavoriteBorder fontSize="large" color="primary" />, title: "Custom Chat Themes", description: "Tailor your chat experience with personalized color schemes, gradients, and layout preferences.", upcoming: true },
      { icon: <LightMode fontSize="large" color="primary" />, title: "Adaptive UI Mode", description: "Automatically adjust the app’s appearance to your environment, using ambient light and system theme.", upcoming: true },
      { icon: <ChatBubbleOutline fontSize="large" color="primary" />, title: "Threaded Conversations", description: "Reply to messages in nested threads to keep discussions organized and contextually clear.", upcoming: true },
      { icon: <PictureAsPdf fontSize="large" color="primary" />, title: "File Previews", description: "Preview PDFs, images, and media inline without leaving the chat window.", upcoming: true },
      { icon: <CalendarMonth fontSize="large" color="primary" />, title: "Meeting Scheduler", description: "Plan and schedule calls or meetings directly within the chat, synced with your calendar.", upcoming: true },
      { icon: <CloudUpload fontSize="large" color="primary" />, title: "Cloud Backup & Restore", description: "Automatically back up your chats to the cloud for easy restoration across devices.", upcoming: true },
      { icon: <Visibility fontSize="large" color="primary" />, title: "Disappearing Messages", description: "Enable time-limited chats with messages that auto-delete after a set duration.", upcoming: true },
    ],
  },
];

const Features: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState("Messaging");

  const currentFeatures = categorizedFeatures.find((c) => c.category === activeCategory)?.items || [];

  return (
    <Box sx={{ py: { xs: 10, md: 16 }, px: { xs: 3, md: 8 }, background: "linear-gradient(180deg, #f9fbff 0%, #ffffff 100%)" }}>
      {/* Title */}
      <Box textAlign="center" mb={12}>
        <Typography
          variant="h3"
          fontWeight={800}
          sx={{
            background: "linear-gradient(90deg, #1565c0, #42a5f5)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            mb: 2,
          }}
        >
          Discover Our Powerful Chat Features
        </Typography>
        <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 700, mx: "auto" }}>
          Seamlessly blending speed, privacy, and design — built for modern communication.
        </Typography>
      </Box>

      {/* Category Tabs */}
      <Box sx={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 2, mb: 10 }}>
        {categorizedFeatures.map((cat) => (
          <Button
            key={cat.category}
            variant="text"
            onClick={() => setActiveCategory(cat.category)}
            sx={{
              textTransform: "none",
              fontWeight: activeCategory === cat.category ? 700 : 500,
              color: activeCategory === cat.category ? "#1976d2" : "#555",
              borderBottom: activeCategory === cat.category ? "3px solid #1976d2" : "3px solid transparent",
              borderRadius: 0,
              px: 2,
              py: 1,
              transition: "all 0.3s ease",
              "&:hover": { color: "#1976d2" },
            }}
          >
            {cat.category}
          </Button>
        ))}
      </Box>

      {/* Features Grid */}
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 5 }}>
        {currentFeatures.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: index * 0.1 }}
          >
            <Paper
              elevation={0}
              sx={{
                p: 5,
                borderRadius: 4,
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(25,118,210,0.15)",
                background: feature.upcoming
                  ? "linear-gradient(145deg, rgba(240,248,255,0.9), rgba(255,255,255,0.85))"
                  : "linear-gradient(145deg, rgba(255,255,255,0.95), rgba(245,247,255,0.85))",
                textAlign: "center",
                boxShadow: "0 6px 20px rgba(0,0,0,0.05), inset 0 0 20px rgba(25,118,210,0.05)",
                transition: "all 0.4s ease",
                "&:hover": { transform: "translateY(-10px)", boxShadow: "0 16px 40px rgba(25,118,210,0.15)" },
              }}
            >
              <Box sx={{ width: 70, height: 70, borderRadius: "50%", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 3, boxShadow: "0 8px 20px rgba(25,118,210,0.3)" }}>
                {feature.icon}
              </Box>

              <Typography variant="h6" fontWeight={700} mb={1}>
                {feature.title}
              </Typography>

              {feature.upcoming && <Chip label="Upcoming" size="small" color="primary" sx={{ fontWeight: 600, mb: 2 }} />}

              <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                {feature.description}
              </Typography>
            </Paper>
          </motion.div>
        ))}
      </Box>
    </Box>
  );
};

export default Features;