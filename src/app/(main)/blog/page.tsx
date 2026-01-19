"use client";

import React, { useState } from "react";
import { Box, Typography, Paper, Button } from "@mui/material";
import { motion } from "framer-motion";

const allBlogPosts = [
  {
    title: "Private & Secure Chats",
    date: "Sep 30, 2025",
    category: "Security",
    excerpt:
      "Enjoy one-on-one private conversations with end-to-end encryption that ensures your messages stay between you and your contacts only.",
  },
  {
    title: "Real-Time Messaging Engine",
    date: "Sep 28, 2025",
    category: "Features",
    excerpt:
      "Our enhanced messaging engine delivers instant messages with zero delay and real-time sync across all devices.",
  },
  {
    title: "Voice & Video Calling",
    date: "Sep 26, 2025",
    category: "Features",
    excerpt:
      "Crystal-clear voice and HD video calls let you connect face-to-face with friends, family, or colleagues effortlessly.",
  },
  {
    title: "Reactions on Messages",
    date: "Sep 24, 2025",
    category: "Features",
    excerpt:
      "Express emotions quickly with our emoji reaction feature — react to specific messages and keep the conversation lively.",
  },
  {
    title: "Starred Messages",
    date: "Sep 22, 2025",
    category: "Productivity",
    excerpt:
      "Mark important messages as ‘starred’ and access them easily anytime from your saved section.",
  },
  {
    title: "Unread Message Notifications",
    date: "Sep 20, 2025",
    category: "Notifications",
    excerpt:
      "Smart alerts now ensure you never miss a message — even when your app is minimized or inactive.",
  },
  {
    title: "Online Status Indicators",
    date: "Sep 18, 2025",
    category: "Features",
    excerpt:
      "Know when your friends are online, typing, or recording voice notes with subtle live indicators.",
  },
  {
    title: "Message Deletion Options",
    date: "Sep 16, 2025",
    category: "Privacy",
    excerpt:
      "Delete messages for yourself or everyone — giving you full control over what stays in chat history.",
  },
  {
    title: "Block & Report Chats",
    date: "Sep 14, 2025",
    category: "Security",
    excerpt:
      "Protect yourself by blocking unwanted users or reporting inappropriate behavior instantly.",
  },
  {
    title: "Encrypted Message Storage",
    date: "Sep 12, 2025",
    category: "Security",
    excerpt:
      "All messages are stored securely with AES-grade encryption, ensuring your data remains private even offline.",
  },
  {
    title: "Friend Requests & Profiles",
    date: "Sep 10, 2025",
    category: "Social",
    excerpt:
      "Send and accept friend requests seamlessly, and explore detailed profiles with avatars and statuses.",
  },
  {
    title: "Read Receipts",
    date: "Sep 8, 2025",
    category: "Features",
    excerpt:
      "Instantly know when your messages have been delivered and read — transparency made simple.",
  },
  {
    title: "Search Friends & Chats",
    date: "Sep 6, 2025",
    category: "Productivity",
    excerpt:
      "Find any friend or message instantly with our improved search system powered by indexed caching.",
  },
  {
    title: "Responsive Design Revamp",
    date: "Sep 4, 2025",
    category: "UI",
    excerpt:
      "Enjoy a perfectly optimized experience on mobile, tablet, and desktop with our refined responsive UI system.",
  },
  // Upcoming Features
  {
    title: "Multi-Device Login",
    date: "Sep 2, 2025",
    category: "Upcoming",
    excerpt:
      "Stay connected seamlessly across multiple devices — sync chats, calls, and notifications in real time.",
  },
  {
    title: "AI Voice Message Transcripts",
    date: "Sep 1, 2025",
    category: "Upcoming",
    excerpt:
      "Get instant voice-to-text transcripts of your voice messages with our upcoming AI-powered assistant.",
  },
  {
    title: "Smart Message Reactions",
    date: "Sep 1, 2025",
    category: "Upcoming",
    excerpt:
      "Enhance your chat experience with advanced animated emoji reactions for every mood.",
  },
  {
    title: "Chat Themes & Custom Colors",
    date: "Sep 1, 2025",
    category: "Upcoming",
    excerpt:
      "Soon you’ll be able to personalize each chat with unique themes, gradients, and background styles.",
  },
  {
    title: "Disappearing Messages",
    date: "Sep 1, 2025",
    category: "Upcoming",
    excerpt:
      "Coming soon: send temporary messages that auto-delete after a custom duration.",
  },
];

const categories = ["All", ...Array.from(new Set(allBlogPosts.map((p) => p.category)))];

const BlogPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredPosts =
    selectedCategory === "All"
      ? allBlogPosts
      : allBlogPosts.filter((post) => post.category === selectedCategory);

  return (
    <Box sx={{ position: "relative", backgroundColor: "#fff", py: { xs: 12, md: 20 }, px: 3, overflow: "hidden" }}>
      
      {/* Title */}
      <Typography
        variant="h3"
        sx={{ textAlign: "center", fontWeight: 700, mb: 6, color: "#111" }}
      >
        Blog & Feature Updates
      </Typography>

      {/* Category Buttons */}
      <Box sx={{ display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 2, mb: 10 }}>
        {categories.map((cat, index) => (
          <Button
            key={index}
            variant="text"
            onClick={() => setSelectedCategory(cat)}
            sx={{
              textTransform: "none",
              fontWeight: selectedCategory === cat ? 700 : 500,
              color: selectedCategory === cat ? "#1976d2" : "#555",
              borderBottom: selectedCategory === cat ? "3px solid #1976d2" : "3px solid transparent",
              borderRadius: 0,
              px: 2,
              py: 1,
              transition: "all 0.3s ease",
              "&:hover": { color: "#1976d2" },
            }}
          >
            {cat}
          </Button>
        ))}
      </Box>

      {/* Blog Cards */}
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          gap: 4,
          justifyContent: "center",
          alignItems: "stretch", // ensures equal height
        }}
      >
        {filteredPosts.map((post, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: index * 0.1 }}
            style={{ flex: "1 1 300px", maxWidth: 350, display: "flex" }}
          >
            <Paper
              elevation={3}
              sx={{
                p: 5,
                borderRadius: 4,
                backgroundColor: "#f9f9f9",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                textAlign: "left",
                height: "100%",
                minHeight: 200, // equal card height
                transition: "transform 0.3s, box-shadow 0.3s",
                "&:hover": {
                  transform: "translateY(-10px)",
                  boxShadow: "0 18px 35px rgba(0,0,0,0.15)",
                },
              }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 1, color: "#1976d2" }}>
                  {post.title}
                </Typography>
                <Typography variant="caption" sx={{ color: "#555", mb: 2, display: "block" }}>
                  {post.date} | {post.category}
                </Typography>
                <Typography variant="body2" sx={{ lineHeight: 1.6, color: "#333", mb: 3 }}>
                  {post.excerpt}
                </Typography>
              </Box>
            </Paper>
          </motion.div>
        ))}
      </Box>
    </Box>
  );
};

export default BlogPage;