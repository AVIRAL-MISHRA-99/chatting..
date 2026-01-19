"use client";

import { Box, Container, Stack, Typography, IconButton, Link } from "@mui/material";
import ChatIcon from "@mui/icons-material/Chat";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import InstagramIcon from "@mui/icons-material/Instagram";
import LinkedInIcon from "@mui/icons-material/LinkedIn";

export default function Footer() {
  return (
    <Box
      sx={{
        bgcolor: "primary.main",
        color: "white",
        mt: 8,
        py: { xs: 6, md: 10 },
        px: { xs: 2, md: 0 },
      }}
    >
      <Container maxWidth="lg">
        {/* Top Section */}
        <Stack
          direction={{ xs: "column", md: "row" }}
          spacing={{ xs: 6, md: 12 }}
          justifyContent="space-between"
        >
          {/* Brand & Description */}
          <Box sx={{ maxWidth: 300 }}>
            <Stack direction="row" alignItems="center" spacing={1} mb={2}>
              <ChatIcon sx={{ fontSize: 32, color: "white" }} />
              <Typography variant="h6" fontWeight="bold">
                ChatX
              </Typography>
            </Stack>
            <Typography variant="body2" sx={{ opacity: 0.9, lineHeight: 1.7 }}>
              ChatX is a secure, fast, and modern chat platform designed to keep you connected with friends and teams worldwide.
            </Typography>
          </Box>

          {/* Quick Links */}
          <Box>
            <Typography variant="h6" fontWeight="bold" mb={2}>
              Quick Links
            </Typography>
            <Stack spacing={1}>
              {["Home", "About", "Features", "Blog"].map((link) => (
                <Link
                  key={link}
                  href={link==="Home" ? '/' : `/${link.toLowerCase()}`}
                  underline="none"
                  sx={{
                    color: "white",
                    "&:hover": { color: "secondary.main" },
                    fontSize: { xs: 14, md: 16 },
                  }}
                >
                  {link}
                </Link>
              ))}
            </Stack>
          </Box>

          {/* Social Media */}
          <Box>
            <Typography variant="h6" fontWeight="bold" mb={2}>
              Follow Us
            </Typography>
            <Stack direction="row" spacing={1.5}>
              {[FacebookIcon, TwitterIcon, InstagramIcon, LinkedInIcon].map((Icon, idx) => (
                <IconButton
                  key={idx}
                  sx={{
                    color: "white",
                    bgcolor: "rgba(255,255,255,0.1)",
                    "&:hover": { bgcolor: "secondary.main", color: "#fff", transform: "scale(1.1)" },
                    transition: "all 0.3s ease",
                  }}
                >
                  <Icon />
                </IconButton>
              ))}
            </Stack>
          </Box>
        </Stack>

        {/* Divider */}
        <Box
          sx={{
            borderTop: "1px solid rgba(255,255,255,0.2)",
            mt: { xs: 6, md: 8 },
          }}
        />

        {/* Bottom Bar */}
        <Typography
          variant="body2"
          sx={{
            textAlign: "center",
            mt: 3,
            opacity: 0.8,
            fontSize: { xs: 12, md: 14 },
          }}
        >
          © {new Date().getFullYear()} ChatX. All rights reserved. Built with ❤️ using Next.js & Material UI.
        </Typography>
      </Container>
    </Box>
  );
}