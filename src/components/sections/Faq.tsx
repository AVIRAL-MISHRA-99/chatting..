// components/FAQSection.tsx
"use client";

import {
  Box,
  Typography,
  Stack,
  IconButton,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

const faqs = [
  {
    question: "Is my data secure?",
    answer:
      "Yes! All messages are end-to-end encrypted, ensuring only you and the recipient can read them.",
  },
  {
    question: "Can I use the chat on mobile?",
    answer:
      "Absolutely. Our platform is fully responsive and works seamlessly on desktops, tablets, and smartphones.",
  },
  {
    question: "Do you support group chats?",
    answer:
      "Yes, you can create groups, add members, and collaborate easily with team or family groups.",
  },
  {
    question: "Can I share files?",
    answer:
      "Yes, you can share images, documents, videos, and other files instantly with cloud support.",
  },
  {
    question: "Is it free to use?",
    answer:
      "Yes, basic features are free forever. Premium plans with advanced features are available.",
  },
];

export default function FAQSection() {
  const [expanded, setExpanded] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    setExpanded(expanded === index ? null : index);
  };

  return (
    <Box
      sx={{
        py: { xs: 10, md: 16 },
        px: { xs: 3, md: 8 },
        bgcolor: "white",
      }}
    >
      {/* Heading */}
      <Stack spacing={2} alignItems="center" mb={10}>
        <Typography
          variant="h3"
          fontWeight="bold"
          sx={{
            background: "linear-gradient(90deg, #1976d2, #42a5f5)",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textAlign: "center",
          }}
        >
          Frequently Asked Questions
        </Typography>
        <Typography
          variant="h6"
          color="text.secondary"
          maxWidth="700px"
          textAlign="center"
        >
          Quick answers to common questions about our chat platform.
        </Typography>
      </Stack>

      {/* FAQ List */}
      <Box maxWidth="800px" mx="auto">
        {faqs.map((faq, index) => {
          const isOpen = expanded === index;
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
              style={{ marginBottom: "16px" }}
            >
              <Box
                onClick={() => handleToggle(index)}
                sx={{
                  borderRadius: 3,
                  boxShadow: isOpen
                    ? "0px 6px 20px rgba(25, 118, 210, 0.15)"
                    : "0px 4px 12px rgba(0,0,0,0.08)",
                  p: 3,
                  cursor: "pointer",
                  bgcolor: "rgba(255,255,255,0.9)",
                  border: "1px solid rgba(25,118,210,0.12)",
                  transition: "all 0.3s ease",
                  "&:hover": {
                    boxShadow: "0px 8px 22px rgba(25,118,210,0.18)",
                  },
                }}
              >
                {/* Question Row */}
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Typography
                    variant="subtitle1"
                    fontWeight="bold"
                    sx={{ color: isOpen ? "primary.main" : "text.primary" }}
                  >
                    {faq.question}
                  </Typography>
                  <IconButton size="small">
                    <motion.div
                      animate={{ rotate: isOpen ? 180 : 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <ExpandMoreIcon color={isOpen ? "primary" : "action"} />
                    </motion.div>
                  </IconButton>
                </Stack>

                {/* Animated Answer */}
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="content"
                      initial="collapsed"
                      animate="open"
                      exit="collapsed"
                      variants={{
                        open: { opacity: 1, height: "auto" },
                        collapsed: { opacity: 0, height: 0 },
                      }}
                      transition={{ duration: 0.35, ease: "easeInOut" }}
                      style={{ overflow: "hidden" }}
                    >
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        mt={2}
                        sx={{ lineHeight: 1.6 }}
                      >
                        {faq.answer}
                      </Typography>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Box>
            </motion.div>
          );
        })}
      </Box>
    </Box>
  );
}