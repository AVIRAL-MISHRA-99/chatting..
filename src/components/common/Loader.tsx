/* PremiumLoaderDynamic.tsx */
"use client";

import { Box, Typography } from "@mui/material";
import { motion } from "framer-motion";

const Loader = ({ text = "Loading..." }: { text?: string }) => {
  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        gap: 4,
        backgroundColor: "transparent",
      }}
    >
      {/* Animated Dots */}
      <Box sx={{ display: "flex", gap: 2 }}>
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -14, 0],
              scale: [1, 1.3, 1],
              backgroundPosition: ["0% 50%", "100% 50%", "0% 50%"],
            }}
            transition={{
              y: {
                repeat: Infinity,
                repeatType: "loop",
                duration: 0.6,
                ease: "easeInOut",
                delay: i * 0.2,
              },
              scale: {
                repeat: Infinity,
                repeatType: "loop",
                duration: 0.6,
                ease: "easeInOut",
                delay: i * 0.2,
              },
              backgroundPosition: {
                duration: 3,
                repeat: Infinity,
                ease: "linear",
              },
            }}
            style={{
              width: 16,
              height: 16,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #ff6ec4, #7873f5, #43e97b, #38f9d7)",
              backgroundSize: "400% 400%",
              boxShadow: "0 0 12px rgba(56,249,215,0.6), 0 0 20px rgba(120,115,245,0.4)",
            }}
          />
        ))}
      </Box>

      {/* Animated Shimmer Text */}
      <motion.div
        animate={{ backgroundPositionX: ["-200%", "200%"] }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        style={{
          background: "linear-gradient(90deg, #e0e0e0 25%, #c1c1c1 50%, #e0e0e0 75%)",
          backgroundSize: "200% auto",
          borderRadius: 4,
          padding: "4px 12px",
        }}
      >
        <Typography
          variant="h6"
          sx={{
            color: "blue",
            backgroundClip: "text",
            WebkitBackgroundClip: "text",
            fontWeight: 600,
            fontSize: "1rem",
            textAlign: "center",
          }}
        >
          {text}
        </Typography>
      </motion.div>
    </Box>
  );
};

export default Loader;