"use client";

import React from "react";
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Button,
  TextField,
  Stack,
  Container,
  Link,
  IconButton,
  useTheme,
  Divider,
} from "@mui/material";
import { LinkedIn, GitHub, Twitter, Email } from "@mui/icons-material";
import { motion } from "framer-motion";

interface TeamMember {
  name: string;
  role: string;
  avatar: string;
  social?: { type: string; link: string }[];
}

const teamMembers: TeamMember[] = [
  {
    name: "Sahil Gupta",
    role: "Founder & Full Stack Developer",
    avatar: "/team/sahil.jpg",
    social: [
      { type: "LinkedIn", link: "https://linkedin.com/in/sahilgupta" },
      { type: "GitHub", link: "https://github.com/sahilgupta" },
      { type: "Twitter", link: "https://twitter.com/sahilgupta" },
    ],
  },
  {
    name: "Jane Doe",
    role: "UI/UX Designer",
    avatar: "/team/jane.jpg",
    social: [
      { type: "LinkedIn", link: "https://linkedin.com/in/janedoe" },
      { type: "GitHub", link: "https://github.com/janedoe" },
      { type: "Twitter", link: "https://twitter.com/janedoe" },
    ],
  },
  {
    name: "John Smith",
    role: "Frontend Developer",
    avatar: "/team/john.jpg",
    social: [
      { type: "LinkedIn", link: "https://linkedin.com/in/johnsmith" },
      { type: "GitHub", link: "https://github.com/johnsmith" },
      { type: "Twitter", link: "https://twitter.com/johnsmith" },
    ],
  },
  {
    name: "Alice Johnson",
    role: "Backend Developer",
    avatar: "/team/alice.jpg",
    social: [
      { type: "LinkedIn", link: "https://linkedin.com/in/alicejohnson" },
      { type: "GitHub", link: "https://github.com/alicejohnson" },
      { type: "Twitter", link: "https://twitter.com/alicejohnson" },
    ],
  },
];

const socialIcon = (type: string) => {
  switch (type) {
    case "LinkedIn":
      return <LinkedIn fontSize="small" />;
    case "GitHub":
      return <GitHub fontSize="small" />;
    case "Twitter":
      return <Twitter fontSize="small" />;
    default:
      return null;
  }
};

export default function AboutPage() {
  const theme = useTheme();
  const MotionBox = motion(Box);

  const fadeUp = {
    hidden: { opacity: 0, y: 40 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
  };

  return (
    <Box sx={{ bgcolor: theme.palette.background.default, py: { xs: 8, md: 12 } }}>
      <Container maxWidth="lg">

        {/* HERO SECTION */}
        <MotionBox textAlign="center" variants={fadeUp} initial="hidden" animate="visible" mb={10}>
  {/* Logo */}
  <motion.div
    initial={{ opacity: 0, scale: 0.7 }}
    animate={{ opacity: 1, scale: 1 }}
    transition={{ duration: 0.8, type: "spring", stiffness: 120 }}
  >
    <Avatar
      src="/output1.png" // replace with your logo path
      alt="ChatFlow Logo"
      sx={{ width: 200, height: 200, mx: "auto", mb: 3, borderRadius: 3 }}
      variant="square"
    />
  </motion.div>

  <Typography variant="h2" fontWeight={700} mb={2}>
    About ChatFlow
  </Typography>
  <Typography
    variant="h6"
    color="text.secondary"
    sx={{ maxWidth: 800, mx: "auto", lineHeight: 1.8 }}
  >
    ChatFlow is a complete chat platform designed to empower individuals, teams, and communities
    to communicate efficiently, collaborate seamlessly, and stay connected in a secure, innovative environment.
    Real-time messaging, voice & video calls, and interactive features make every conversation meaningful,
    while end-to-end encryption ensures your privacy is always protected.
  </Typography>
</MotionBox>

        {/* ABOUT US */}
        <MotionBox variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} mb={12}>
          <Paper
            elevation={4}
            sx={{
              p: { xs: 4, md: 6 },
              borderRadius: 3,
              bgcolor: theme.palette.background.paper,
              textAlign: "center",
            }}
          >
            <Typography variant="h4" fontWeight={700} mb={3}>
              Why ChatFlow?
            </Typography>
            <Typography variant="body1" color="text.secondary" mb={2} sx={{ lineHeight: 1.8 }}>
              At ChatFlow, communication is effortless, secure, and engaging. Whether you’re connecting
              with friends, coordinating with your team, or participating in communities, we ensure your conversations
              are delivered instantly and reliably. Enjoy features like group chats, emoji reactions, searchable history,
              file sharing, and multi-device access — all in a simple, intuitive interface.
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.8 }}>
              Our mission is to make digital conversations seamless and meaningful, while our vision is to redefine
              the way people interact online — safely, efficiently, and enjoyably.
            </Typography>
          </Paper>
        </MotionBox>

        {/* TEAM SECTION */}
        <Box mb={12} textAlign="center">
          <Typography variant="h4" fontWeight={700} mb={6}>
            Meet Our Team
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={4} justifyContent="center" flexWrap="wrap">
            {teamMembers.map((member, i) => (
              <Paper
                key={i}
                elevation={5}
                sx={{
                  width: 260,
                  p: 4,
                  borderRadius: 3,
                  textAlign: "center",
                  bgcolor: theme.palette.background.paper,
                  transition: "0.3s",
                  "&:hover": { boxShadow: 12, transform: "translateY(-8px)" },
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                }}
              >
                <Avatar
                  src={member.avatar}
                  alt={member.name}
                  sx={{
                    width: 100,
                    height: 100,
                    mb: 2,
                    border: "3px solid",
                    borderColor: "primary.main",
                  }}
                />
                <Typography variant="h6" fontWeight={600}>
                  {member.name}
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={2} textAlign="center">
                  {member.role}
                </Typography>
                <Stack direction="row" justifyContent="center" spacing={1}>
                  {member.social?.map((social) => (
                    <IconButton
                      key={social.type}
                      color="primary"
                      component={Link}
                      href={social.link}
                      target="_blank"
                    >
                      {socialIcon(social.type)}
                    </IconButton>
                  ))}
                </Stack>
              </Paper>
            ))}
          </Stack>
        </Box>

        {/* CONTACT SECTION */}
        <Box textAlign="center" mb={8}>
          <Typography variant="h4" fontWeight={700} mb={4}>
            Get in Touch
          </Typography>
          <Stack
            direction="column"
            spacing={3}
            alignItems="center"
            sx={{ maxWidth: 600, mx: "auto" }}
          >
            <TextField label="Name" fullWidth />
            <TextField label="Email" type="email" fullWidth />
            <TextField label="Message" multiline rows={4} fullWidth />
            <Button variant="contained" size="large" endIcon={<Email />}>
              Send Message
            </Button>
          </Stack>
        </Box>

        {/* CTA FOOTER */}
        <Box textAlign="center" py={6}>
          <Divider sx={{ mb: 4 }} />
          <Typography variant="h5" fontWeight={600} mb={2}>
            Ready to Experience Seamless Communication?
          </Typography>
          <Button variant="contained" size="large">
            Get Started Now
          </Button>
        </Box>
      </Container>
    </Box>
  );
}