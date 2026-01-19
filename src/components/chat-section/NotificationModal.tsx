/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React from "react";
import {
  Modal,
  Box,
  Typography,
  Avatar,
  Stack,
  IconButton,
  Divider,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { decryptMessage } from "../authentication/encrpytMessage";

interface NotificationModalProps {
  open: boolean;
  onClose: () => void;
  unreadMessages: any[]; // Array of { friendId, chatId, latestMessage, avatarUrl, fullName, unreadCount }
}

const NotificationModal: React.FC<NotificationModalProps> = ({
  open,
  onClose,
  unreadMessages,
}) => {

  return (
    <Modal open={open} onClose={onClose} sx={{ zIndex: 1300 }}>
      <Box
        sx={{
          position: "absolute" as const,
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: 420,
          maxHeight: "75vh",
          bgcolor: "background.paper",
          boxShadow: "0 8px 30px rgba(0,0,0,0.2)",
          borderRadius: 3,
          p: 3,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
          <Typography variant="h6" fontWeight={700}>
            Unread Messages
          </Typography>
          <IconButton onClick={onClose} size="small" sx={{ color: "text.secondary" }}>
            <CloseIcon />
          </IconButton>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {/* Message List */}
        <Box
          sx={{
            overflowY: "auto",
            flex: 1,
            "&::-webkit-scrollbar": { width: 6 },
            "&::-webkit-scrollbar-thumb": { backgroundColor: "#c4c4c4", borderRadius: 3 },
            "&::-webkit-scrollbar-track": { backgroundColor: "#f0f0f0" },
          }}
        >
          {unreadMessages.length === 0 ? (
            <Typography
              variant="body2"
              color="text.secondary"
              textAlign="center"
              mt={4}
              fontStyle="italic"
            >
              No unread messages
            </Typography>
          ) : (
            unreadMessages.map((msg) => (
              <Box
                key={msg.friendId}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 2,
                  p: 1.5,
                  mb: 1.5,
                  borderRadius: 2,
                  bgcolor: "grey.50",
                  transition: "all 0.3s",
                  cursor: "pointer",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                  "&:hover": {
                    bgcolor: "grey.100",
                    transform: "translateY(-2px)",
                    boxShadow: "0 4px 12px rgba(0,0,0,0.12)",
                  },
                }}
              >
                <Box sx={{ position: "relative" }}>
                  <Avatar
                    src={msg.avatarUrl || undefined}
                    sx={{ width: 50, height: 50, fontWeight: 600 }}
                  >
                    {!msg.avatarUrl && msg.fullName[0]}
                  </Avatar>
                  {/* Unread count badge at top-left */}
                  {msg.unreadCount > 0 && (
                    <Box
                      sx={{
                        position: "absolute",
                        top: -6,
                        left: -6,
                        bgcolor: "error.main",
                        color: "white",
                        borderRadius: "50%",
                        minWidth: 20,
                        minHeight: 20,
                        px: 0.6,
                        fontSize: "0.7rem",
                        fontWeight: 600,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "2px solid white",
                      }}
                    >
                      {msg.unreadCount}
                    </Box>
                  )}
                </Box>

                <Stack spacing={0.3} flex={1}>
                  <Typography fontWeight={600} fontSize={15}>
                    {msg.fullName}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    noWrap
                    sx={{ maxWidth: "280px" }}
                  >
                    {decryptMessage(msg.latestMessage)}
                  </Typography>
                </Stack>
              </Box>
            ))
          )}
        </Box>
      </Box>
    </Modal>
  );
};

export default NotificationModal;