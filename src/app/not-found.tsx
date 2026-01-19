// app/not-found.tsx
"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Box, Typography, Button } from "@mui/material";
import { motion } from "framer-motion";

const NotFoundPage: React.FC = () => {
  const router = useRouter();

  return (
    <Box
      sx={{
        height: "100vh",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        bgcolor: "background.default",
        px: 3,
        textAlign: "center",
        background: "white",
      }}
    >
      {/* Animated 404 */}
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <Typography
          variant="h1"
          sx={{
            fontSize: { xs: 80, md: 140 },
            fontWeight: 900,
            mb: 2,
            color: "primary.main",
            letterSpacing: 3,
            textShadow: "2px 2px 8px rgba(0,0,0,0.1)",
          }}
        >
          404
        </Typography>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        <Typography
          variant="h4"
          sx={{
            mb: 2,
            fontWeight: 700,
            color: "text.primary",
          }}
        >
          Oops! Page Not Found
        </Typography>

        <Typography
          variant="body1"
          sx={{
            mb: 4,
            maxWidth: 450,
            color: "text.secondary",
            lineHeight: 1.6,
          }}
        >
          The page you’re looking for doesn’t exist, may have been removed, or the URL might be incorrect.
        </Typography>

        <Button
          variant="contained"
          color="primary"
          onClick={() => router.push("/")}
          sx={{
            px: 6,
            py: 2,
            fontWeight: 600,
            borderRadius: 3,
            boxShadow: "0px 6px 20px rgba(0,0,0,0.1)",
            textTransform: "none",
            transition: "all 0.3s ease",
            "&:hover": {
              bgcolor: "primary.dark",
              boxShadow: "0px 10px 25px rgba(0,0,0,0.2)",
              transform: "translateY(-2px)",
            },
          }}
        >
          Go Back Home
        </Button>
      </motion.div>
    </Box>
  );
};

export default NotFoundPage;
