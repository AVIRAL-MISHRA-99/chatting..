// components/StatsSection.tsx
"use client";

import { Box, Stack, Paper, Typography } from "@mui/material";
import { motion } from "framer-motion";
import CountUp from "react-countup";
import PeopleIcon from "@mui/icons-material/People";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import MessageIcon from "@mui/icons-material/Message";
import CloudDoneIcon from "@mui/icons-material/CloudDone";

const stats = [
  {
    id: 1,
    label: "Active Users",
    value: 10000,
    suffix: "+",
    icon: <PeopleIcon fontSize="large" />,
    color: "#1976d2",
  },
  {
    id: 2,
    label: "Uptime",
    value: 99.9,
    suffix: "%",
    icon: <AccessTimeIcon fontSize="large" />,
    color: "#388e3c",
  },
  {
    id: 3,
    label: "Messages Sent",
    value: 5000000,
    suffix: "+",
    icon: <MessageIcon fontSize="large" />,
    color: "#f57c00",
  },
  {
    id: 4,
    label: "Files Shared",
    value: 200000,
    suffix: "+",
    icon: <CloudDoneIcon fontSize="large" />,
    color: "#0288d1",
  },
];

export default function StatsSection() {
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
          variant="h4"
          fontWeight="bold"
          sx={{
            background: "linear-gradient(90deg, #1976d2, #42a5f5)",
            backgroundClip: "text",
            textFillColor: "transparent",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textAlign: "center",
          }}
        >
          Trusted by Thousands
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          maxWidth="700px"
          textAlign="center"
        >
          Our chat platform is built to scale and loved by users worldwide.
        </Typography>
      </Stack>

      {/* Stats Cards */}
      <Stack
        direction={{ xs: "column", md: "row" }}
        spacing={{ xs: 6, md: 4 }}
        justifyContent="center"
        flexWrap="wrap"
      >
        {stats.map((stat, index) => (
          <motion.div
            key={stat.id}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.15, duration: 0.7, type: "spring" }}
            viewport={{ once: true }}
            style={{ flex: "1 1 250px", minWidth: 250 }}
          >
            <Paper
              elevation={3}
              component={motion.div}
              whileHover={{ scale: 1.05, translateY: -5 }}
              transition={{ duration: 0.3 }}
              sx={{
                p: 5,
                borderRadius: 4,
                textAlign: "center",
                background:
                  "linear-gradient(145deg, rgba(255,255,255,0.95), rgba(245,247,255,0.95))",
                backdropFilter: "blur(12px)",
                boxShadow:
                  "0 8px 25px rgba(0,0,0,0.08), 0 0 20px rgba(25,118,210,0.05)",
                cursor: "default",
              }}
            >
              <Stack spacing={2} alignItems="center">
                {/* Icon Circle */}
                <Box
                  sx={{
                    width: 64,
                    height: 64,
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    bgcolor: stat.color,
                    color: "white",
                    fontSize: 32,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                  }}
                >
                  {stat.icon}
                </Box>

                {/* Count */}
                <Typography
                  variant="h4"
                  fontWeight="bold"
                  sx={{ color: stat.color }}
                >
                  <CountUp
                    end={stat.value}
                    duration={2.5}
                    separator=","
                    suffix={stat.suffix}
                  />
                </Typography>

                {/* Label */}
                <Typography variant="body1" color="text.secondary">
                  {stat.label}
                </Typography>
              </Stack>
            </Paper>
          </motion.div>
        ))}
      </Stack>
    </Box>
  );
}