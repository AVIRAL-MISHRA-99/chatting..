import { Avatar, Box, Paper, Typography } from "@mui/material";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import React from "react";

const SelectFile = () => {
  return (
    <Box
      flex={1}
      display="flex"
      alignItems="center"
      justifyContent="center"
      sx={{
        height: "100%",
        bgcolor: "background.default",
        px: 2,
      }}
    >
      <Paper
        elevation={6}
        sx={{
          p: { xs: 4, sm: 6 },
          borderRadius: 6,
          textAlign: "center",
          maxWidth: 400,
          width: "100%",
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          transition: "all 0.3s ease",
          cursor: "pointer",
          "&:hover": {
            transform: "translateY(-6px)",
            boxShadow: "0 12px 24px rgba(0,0,0,0.15)",
          },
        }}
      >
        <Avatar
          sx={{
            bgcolor: "primary.main",
            width: 100,
            height: 100,
            mb: 4,
            mx: "auto",
            fontSize: 48,
            transition: "all 0.3s",
            "&:hover": {
              transform: "scale(1.1)",
            },
          }}
        >
          <ChatBubbleOutlineIcon fontSize="inherit" />
        </Avatar>

        <Typography
          variant="h5"
          fontWeight={700}
          gutterBottom
          sx={{
            color: "text.primary",
            mb: 1,
            letterSpacing: 0.5,
          }}
        >
          Start a Conversation
        </Typography>

        <Typography
          variant="body1"
          sx={{
            color: "text.secondary",
            lineHeight: 1.7,
            px: 2,
          }}
        >
          Select a friend from the sidebar to begin chatting. Your conversations
          are secure and private.
        </Typography>
      </Paper>
    </Box>
  );
};

export default SelectFile;